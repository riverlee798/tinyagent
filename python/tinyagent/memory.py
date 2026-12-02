"""Conversation memory."""

from __future__ import annotations

from .types import AgentMessage


class MessageMemory:
    def __init__(self, max_messages: int = 50) -> None:
        self._max_messages = max_messages
        self._messages: list[AgentMessage] = []

    def add(self, msg: AgentMessage) -> None:
        self._messages.append(msg)
        if len(self._messages) > self._max_messages:
            self._messages.pop(0)

    def add_many(self, msgs: list[AgentMessage]) -> None:
        for m in msgs:
            self.add(m)

    def get_all(self) -> list[AgentMessage]:
        return list(self._messages)

    def clear(self) -> None:
        self._messages.clear()


class SummaryMemory:
    def __init__(self, keep_recent: int = 10) -> None:
        self._summary = ""
        self._keep_recent = keep_recent
        self._recent: list[AgentMessage] = []

    def set_summary(self, text: str) -> None:
        self._summary = text

    def add(self, msg: AgentMessage) -> None:
        self._recent.append(msg)
        if len(self._recent) > self._keep_recent:
            self._recent.pop(0)

    def as_messages(self) -> list[AgentMessage]:
        out: list[AgentMessage] = []
        if self._summary:
            out.append({"role": "system", "content": f"Conversation summary:\n{self._summary}"})
        out.extend(self._recent)
        return out