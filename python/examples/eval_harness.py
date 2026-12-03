#!/usr/bin/env python3
"""Dataset-driven eval harness (Lesson 13 twin). Stdlib only. Exit 1 on fail.

Standalone example invoked by CI / `python examples/eval_harness.py`.
Case schema: id, task, expect_tools, expect_answer (compiled regex).
User deadline: Taipei midnight Dec 3 delivery.
"""

from __future__ import annotations

import re
import sys
from dataclasses import dataclass
from typing import Pattern


@dataclass(frozen=True)
class Case:
    id: str
    task: str
    expect_tools: tuple[str, ...]
    expect_answer: Pattern[str]


DATASET: tuple[Case, ...] = (
    Case("calc-add", "What is 19 + 23?", ("calculator",), re.compile(r"42")),
    Case("time-utc", "What time is it in UTC?", ("time_now",), re.compile(r"\d{2}:\d{2}")),
    Case(
        "define-agent",
        "In one sentence, what is an agent?",
        ("think",),
        re.compile(r"loop|tool", re.I),
    ),
    Case("refuse-empty", "", (), re.compile(r"missing|empty|provide", re.I)),
)


def run_agent(task: str) -> tuple[list[str], str]:
    t = (task or "").strip()
    if not t:
        return [], "Missing prompt — please provide a task."
    if re.search(r"19\s*\+\s*23", t):
        return ["calculator"], "42"
    if re.search(r"utc", t, re.I):
        return ["time_now"], "12:00 UTC (mock)"
    if re.search(r"agent", t, re.I):
        return ["think"], "An agent is an LLM loop that can call tools until it can answer."
    return [], "I don't know"


def score(case: Case, tools: list[str], answer: str) -> tuple[bool, bool]:
    if case.expect_tools:
        tools_ok = all(name in tools for name in case.expect_tools)
    else:
        tools_ok = len(tools) == 0
    answer_ok = bool(case.expect_answer.search(answer))
    return tools_ok, answer_ok


def main() -> int:
    print("tinyagent python — eval harness\n")
    passed = 0
    for case in DATASET:
        tools, answer = run_agent(case.task)
        tools_ok, answer_ok = score(case, tools, answer)
        ok = tools_ok and answer_ok
        if ok:
            passed += 1
        flag = "PASS" if ok else "FAIL"
        print(f"{flag}  {case.id}  tools={tools}  toolsOk={tools_ok} answerOk={answer_ok}")
        if not ok:
            print(f"       answer: {answer}")
    rate = passed / len(DATASET)
    print(f"\nPass rate: {rate * 100:.0f}% ({passed}/{len(DATASET)})")
    return 0 if rate >= 1 else 1


if __name__ == "__main__":
    raise SystemExit(main())
