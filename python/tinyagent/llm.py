"""LLM adapters: real APIs + DemoProvider for offline demos."""

from __future__ import annotations

import json
import os
import re
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from .types import AgentMessage, LLMProvider


def _env(name: str, fallback: str = "") -> str:
    return os.environ.get(name, fallback)


class OpenAICompatibleProvider:
    """OpenAI-compatible chat/completions via urllib (stdlib only)."""

    def __init__(
        self,
        *,
        api_key: str | None = None,
        base_url: str | None = None,
        model: str | None = None,
        headers: dict[str, str] | None = None,
    ) -> None:
        self.api_key = api_key if api_key is not None else _env("OPENAI_API_KEY", "")
        raw_base = base_url if base_url is not None else _env("OPENAI_BASE_URL", "https://api.openai.com/v1")
        self.base_url = raw_base.rstrip("/")
        self.model = model if model is not None else _env("OPENAI_MODEL", "gpt-4o-mini")
        self.headers: dict[str, str] = {"Content-Type": "application/json", **(headers or {})}
        if self.api_key:
            self.headers["Authorization"] = f"Bearer {self.api_key}"

    async def complete(self, messages: list[AgentMessage]) -> str:
        payload: dict[str, Any] = {
            "model": self.model,
            "messages": [
                {
                    "role": m["role"],
                    "content": m["content"],
                    **({"name": m["name"]} if m.get("name") else {}),
                }
                for m in messages
            ],
            "temperature": 0.2,
        }
        data = json.dumps(payload).encode("utf-8")
        req = Request(
            f"{self.base_url}/chat/completions",
            data=data,
            method="POST",
            headers=self.headers,
        )
        try:
            with urlopen(req, timeout=120) as res:
                body = json.loads(res.read().decode("utf-8"))
        except HTTPError as e:
            detail = e.read().decode("utf-8", errors="replace")[:300]
            raise RuntimeError(f"LLM HTTP {e.code}: {detail}") from e
        except URLError as e:
            raise RuntimeError(f"LLM request failed: {e.reason}") from e
        choices = body.get("choices") or []
        if not choices:
            return ""
        msg = choices[0].get("message") or {}
        return str(msg.get("content", "")).strip()


class DemoProvider:
    """Deterministic demo LLM: think → calculator → final_answer for math-ish prompts."""

    async def complete(self, messages: list[AgentMessage]) -> str:
        last_user = ""
        for m in reversed(messages):
            if m.get("role") == "user":
                last_user = m.get("content", "")
                break
        nums = [float(x) for x in re.findall(r"\d+(?:\.\d+)?", last_user)] or [12.0, 8.0]
        a, b = nums[0], nums[1] if len(nums) > 1 else 8.0
        if re.search(r"multiply|times|乘|\*", last_user, re.I):
            op = "*"
        elif re.search(r"divide|除|/", last_user, re.I):
            op = "/"
        elif re.search(r"minus|subtract|减", last_user, re.I) or re.search(r"\d\s*-\s*\d", last_user):
            op = "-"
        else:
            op = "+"
        if op == "*":
            expr = f"{a:g} * {b:g}"
        elif op == "/":
            expr = f"{a:g} / {b:g}"
        elif op == "-":
            expr = f"{a:g} - {b:g}"
        else:
            expr = f"{a:g} + {b:g}"

        tool_msgs = sum(1 for m in messages if m.get("role") == "tool")

        if tool_msgs == 0:
            note = last_user[:80].replace('"', "'")
            return (
                "<thought>I'll break down the question, then compute.</thought>\n"
                f'<tool_call>{{"name":"think","arguments":{{"note":"User wants: {note}"}}}}</tool_call>'
            )
        if tool_msgs == 1:
            return f'<tool_call>{{"name":"calculator","arguments":{{"expression":"{expr}"}}}}</tool_call>'
        if op == "*":
            demo_result = a * b
        elif op == "/":
            demo_result = a / b if b != 0 else float("nan")
        elif op == "-":
            demo_result = a - b
        else:
            demo_result = a + b
        return (
            f"<final_answer>Based on the calculation ({expr} = {demo_result:g}): {demo_result:g}. "
            "(DemoProvider — swap in OpenAICompatibleProvider for real reasoning.)</final_answer>"
        )