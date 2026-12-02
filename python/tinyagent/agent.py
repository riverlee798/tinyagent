"""
TinyAgent — a teachable ReAct loop.
Protocol: model emits <thought>, <tool_call>{json}</tool_call>, or <final_answer>.
"""

from __future__ import annotations

import json
import re
from typing import Any, Callable

from .memory import MessageMemory
from .tools import ToolRegistry, create_default_registry
from .types import AgentConfig, AgentEvent, AgentMessage, LLMProvider, ToolResult

AgentListener = Callable[[AgentEvent], None]

DEFAULT_SYSTEM = """You are a helpful agent with tools.
Respond using this format (one step at a time):
<thought>brief reasoning</thought>
<tool_call>{"name":"TOOL_NAME","arguments":{...}}</tool_call>
When done:
<final_answer>user-facing answer</final_answer>

Available tools:
"""


def parse_model_output(text: str) -> dict[str, Any]:
    thought_m = re.search(r"<thought>([\s\S]*?)</thought>", text, re.I)
    final_m = re.search(r"<final_answer>([\s\S]*?)</final_answer>", text, re.I)
    tool_m = re.search(r"<tool_call>([\s\S]*?)</tool_call>", text, re.I)
    thought = thought_m.group(1).strip() if thought_m else None
    final_answer = final_m.group(1).strip() if final_m else None
    tool_call = None
    if tool_m:
        block = tool_m.group(1).strip()
        try:
            j = json.loads(block)
            if j.get("name"):
                tool_call = {"name": j["name"], "arguments": j.get("arguments") or {}}
        except json.JSONDecodeError:
            pass
    if not tool_call and not final_answer:
        json_m = re.search(r'\{[\s\S]*"name"\s*:\s*"[^"]+"', text)
        if json_m:
            try:
                j = json.loads(json_m.group(0))
                tool_call = {"name": j["name"], "arguments": j.get("arguments") or {}}
            except json.JSONDecodeError:
                pass
    return {"thought": thought, "tool_call": tool_call, "final_answer": final_answer}


class TinyAgent:
    def __init__(
        self,
        llm: LLMProvider,
        *,
        tools: ToolRegistry | None = None,
        memory: MessageMemory | None = None,
        config: AgentConfig | None = None,
    ) -> None:
        self._llm = llm
        self._tools = tools or create_default_registry()
        self._memory = memory or MessageMemory()
        self._config = config or AgentConfig()
        self._listeners: list[AgentListener] = []

    def on(self, listener: AgentListener) -> Callable[[], None]:
        self._listeners.append(listener)

        def off() -> None:
            self._listeners[:] = [l for l in self._listeners if l is not listener]

        return off

    def _emit(self, event: AgentEvent) -> None:
        for listener in self._listeners:
            listener(event)

    async def run(self, user_text: str) -> str:
        self._memory.add({"role": "user", "content": user_text})
        system = (self._config.system or DEFAULT_SYSTEM) + self._tools.describe_for_prompt()
        max_steps = self._config.max_steps

        for step in range(1, max_steps + 1):
            self._emit({"type": "step", "n": step, "max": max_steps})
            messages: list[AgentMessage] = [{"role": "system", "content": system}, *self._memory.get_all()]

            try:
                raw = await self._llm.complete(messages)
            except Exception as e:
                message = str(e)
                self._emit({"type": "error", "message": message})
                raise

            self._memory.add({"role": "assistant", "content": raw})
            parsed = parse_model_output(raw)

            if parsed.get("thought"):
                self._emit({"type": "thought", "text": parsed["thought"]})

            if parsed.get("final_answer"):
                self._emit({"type": "answer", "text": parsed["final_answer"]})
                return parsed["final_answer"]

            tc = parsed.get("tool_call")
            if tc:
                name = tc["name"]
                args = tc["arguments"]
                self._emit({"type": "tool_call", "name": name, "args": args})
                if name == "final_answer":
                    result = ToolResult(ok=True, output=str(args.get("text", "")))
                else:
                    result = await self._tools.run(name, args)
                self._emit({"type": "tool_result", "name": name, "result": result})
                self._memory.add({"role": "tool", "name": name, "content": result.output})
                if name == "final_answer" and result.ok:
                    self._emit({"type": "answer", "text": result.output})
                    return result.output
                continue

            self._memory.add(
                {"role": "user", "content": "Please use <tool_call> or <final_answer> as instructed."}
            )

        msg = f"Stopped after {max_steps} steps without <final_answer>."
        self._emit({"type": "error", "message": msg})
        return msg