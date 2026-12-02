#!/usr/bin/env python3
"""Zero-config demo — run from python/: python examples/basic.py"""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path

_ROOT = Path(__file__).resolve().parents[1]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from tinyagent import DemoProvider, TinyAgent


def main() -> None:
    agent = TinyAgent(DemoProvider())

    def on_event(event: dict) -> None:
        t = event["type"]
        if t == "thought":
            print("\n💭", event["text"])
        elif t == "tool_call":
            print("🔧", event["name"], event["args"])
        elif t == "tool_result":
            print("   →", event["result"].output[:120])
        elif t == "answer":
            print("\n✅", event["text"])
        elif t == "error":
            print("❌", event["message"], file=sys.stderr)

    agent.on(on_event)
    question = "What is 12 plus 8?"
    print("Question:", question)
    answer = asyncio.run(agent.run(question))
    print("\n--- done ---\n", answer)


if __name__ == "__main__":
    main()