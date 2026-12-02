"""Tool registry and safe builtins."""

from __future__ import annotations

import ast
import operator
import re
from datetime import datetime, timezone
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener

from .types import Tool, ToolResult

_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}


def _safe_eval_expression(raw: str) -> float:
    expr = raw.strip()
    if not re.match(r"^[\d\s+\-*/().]+$", expr):
        raise ValueError("Only basic arithmetic allowed")
    node = ast.parse(expr, mode="eval")

    def _eval(n: ast.AST) -> float:
        if isinstance(n, ast.Expression):
            return _eval(n.body)
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)):
            return float(n.value)
        if isinstance(n, ast.UnaryOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](_eval(n.operand))  # type: ignore[arg-type]
        if isinstance(n, ast.BinOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](_eval(n.left), _eval(n.right))  # type: ignore[arg-type]
        raise ValueError("Expression not allowed")

    value = _eval(node)
    if not isinstance(value, (int, float)) or value != value or value in (float("inf"), float("-inf")):
        raise ValueError("Expression did not yield a finite number")
    return float(value)


def _is_blocked_http_host(hostname: str) -> bool:
    """Block private, link-local, and metadata-style hosts (IPv4 + IPv6)."""
    host = hostname.lower().strip("[]")
    if not host:
        return True
    if host in ("localhost", "0.0.0.0"):
        return True
    if host.endswith(".local") or host.endswith(".internal"):
        return True
    if re.match(r"^(127\.|10\.|192\.168\.|169\.254\.|0\.)", host):
        return True
    if re.match(r"^172\.(1[6-9]|2\d|3[01])\.", host):
        return True
    if host == "::1" or host.startswith(("fe80:", "fc00:", "fd00:")):
        return True
    if host.startswith("::ffff:"):
        tail = host[7:]
        if re.match(r"^\d+\.\d+\.\d+\.\d+$", tail):
            return _is_blocked_http_host(tail)
        parts = re.match(r"^([0-9a-f]{1,4}):([0-9a-f]{1,4})$", tail, re.I)
        if parts:
            hi = int(parts.group(1), 16)
            lo = int(parts.group(2), 16)
            dotted = f"{(hi >> 8) & 255}.{hi & 255}.{(lo >> 8) & 255}.{lo & 255}"
            return _is_blocked_http_host(dotted)
        return True
    return False


class _NoRedirectHandler(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: ARG002
        return None


_HTTP_GET_OPENER = build_opener(_NoRedirectHandler)


def _run_calculator(args: dict[str, Any]) -> ToolResult:
    try:
        v = _safe_eval_expression(str(args.get("expression", "")))
        return ToolResult(ok=True, output=str(v), data=v)
    except Exception as e:
        return ToolResult(ok=False, output=str(e))


calculator = Tool(
    name="calculator",
    description="Evaluate a basic arithmetic expression (e.g. (2+3)*4).",
    parameters={
        "expression": {"type": "string", "description": "Arithmetic expression", "required": True},
    },
    execute=_run_calculator,
)

time_now = Tool(
    name="time_now",
    description="Current UTC time in ISO 8601.",
    parameters={},
    execute=lambda _args: ToolResult(
        ok=True,
        output=datetime.now(timezone.utc).isoformat(),
        data=datetime.now(timezone.utc).isoformat(),
    ),
)


async def _http_get_execute(args: dict[str, Any]) -> ToolResult:
    url = str(args.get("url", ""))
    try:
        u = urlparse(url)
    except Exception:
        return ToolResult(ok=False, output="Invalid URL")
    if u.scheme not in ("http", "https"):
        return ToolResult(ok=False, output="Only http(s) allowed")
    if not u.hostname or _is_blocked_http_host(u.hostname):
        return ToolResult(ok=False, output="Private/local hosts blocked")
    try:
        req = Request(url, method="GET", headers={"User-Agent": "tinyagent/0.1"})
        with _HTTP_GET_OPENER.open(req, timeout=30) as res:
            body = res.read().decode("utf-8", errors="replace")[:8192]
            status = getattr(res, "status", 200)
            return ToolResult(ok=200 <= status < 400, output=f"status {status}\n{body}")
    except HTTPError as e:
        text = e.read().decode("utf-8", errors="replace")[:8192]
        return ToolResult(ok=False, output=f"status {e.code}\n{text}")
    except URLError as e:
        return ToolResult(ok=False, output=str(e.reason))
    except Exception as e:
        return ToolResult(ok=False, output=str(e))


http_get = Tool(
    name="http_get",
    description="Fetch a public URL (GET). Returns body text, truncated to 8k chars.",
    parameters={"url": {"type": "string", "description": "https://…", "required": True}},
    execute=_http_get_execute,
)

think = Tool(
    name="think",
    description="Write a short private note (not shown to user until you answer).",
    parameters={"note": {"type": "string", "description": "Your reasoning scratchpad", "required": True}},
    execute=lambda args: ToolResult(ok=True, output=str(args.get("note", ""))),
)

final_answer_tool = Tool(
    name="final_answer",
    description="Return the final user-facing answer and stop.",
    parameters={"text": {"type": "string", "description": "Answer for the user", "required": True}},
    execute=lambda args: ToolResult(ok=True, output=str(args.get("text", ""))),
)


class ToolRegistry:
    def __init__(self) -> None:
        self._tools: dict[str, Tool] = {}

    def register(self, tool: Tool) -> None:
        self._tools[tool.name] = tool

    def get(self, name: str) -> Tool | None:
        return self._tools.get(name)

    def list_tools(self) -> list[Tool]:
        return list(self._tools.values())

    def describe_for_prompt(self) -> str:
        return "\n".join(f"- {t.name}: {t.description}" for t in self.list_tools())

    async def run(self, name: str, args: dict[str, Any]) -> ToolResult:
        tool = self._tools.get(name)
        if not tool:
            return ToolResult(ok=False, output=f"Unknown tool: {name}")
        result = tool.execute(args)
        if hasattr(result, "__await__"):
            return await result  # type: ignore[misc]
        return result  # type: ignore[return-value]


def create_default_registry() -> ToolRegistry:
    r = ToolRegistry()
    for t in (calculator, time_now, http_get, think, final_answer_tool):
        r.register(t)
    return r