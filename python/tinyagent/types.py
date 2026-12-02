"""Core types for tinyagent."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable, Coroutine, Literal, Protocol, TypedDict, Union

MessageRole = Literal["system", "user", "assistant", "tool"]


class AgentMessage(TypedDict, total=False):
    role: MessageRole
    content: str
    name: str


class ToolParam(TypedDict, total=False):
    type: str
    description: str
    required: bool


@dataclass
class ToolResult:
    ok: bool
    output: str
    data: Any = None


ToolExecute = Callable[
    [dict[str, Any]],
    Union[ToolResult, Coroutine[Any, Any, ToolResult]],
]


@dataclass
class Tool:
    name: str
    description: str
    parameters: dict[str, ToolParam]
    execute: ToolExecute


class StepEvent(TypedDict):
    type: Literal["step"]
    n: int
    max: int


class ThoughtEvent(TypedDict):
    type: Literal["thought"]
    text: str


class ToolCallEvent(TypedDict):
    type: Literal["tool_call"]
    name: str
    args: dict[str, Any]


class ToolResultEvent(TypedDict):
    type: Literal["tool_result"]
    name: str
    result: ToolResult


class AnswerEvent(TypedDict):
    type: Literal["answer"]
    text: str


class ErrorEvent(TypedDict):
    type: Literal["error"]
    message: str


AgentEvent = Union[
    StepEvent,
    ThoughtEvent,
    ToolCallEvent,
    ToolResultEvent,
    AnswerEvent,
    ErrorEvent,
]


@dataclass
class AgentConfig:
    system: str | None = None
    max_steps: int = 8
    tool_protocol: Literal["json", "xml"] = "json"


class LLMProvider(Protocol):
    async def complete(self, messages: list[AgentMessage]) -> str: ...