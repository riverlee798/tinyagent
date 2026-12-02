"""Minimal unittest mirror of core/test/agent.test.mjs — no third-party deps."""

from __future__ import annotations

import asyncio
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from tinyagent import DemoProvider, TinyAgent  # noqa: E402


class DemoAgentTests(unittest.TestCase):
    def test_demo_math_loop(self) -> None:
        events: list[dict] = []

        async def run() -> str:
            agent = TinyAgent(DemoProvider())
            agent.on(lambda e: events.append(e))
            return await agent.run("What is 3 + 4?")

        answer = asyncio.run(run())
        types = [e.get("type") for e in events]
        self.assertIn("thought", types)
        self.assertIn("tool_call", types)
        self.assertIn("tool_result", types)
        self.assertIn("answer", types)
        self.assertIn("7", answer)

        calc = next(e for e in events if e.get("type") == "tool_call" and e.get("name") == "calculator")
        self.assertIn("3", str(calc.get("args", {})))
        self.assertIn("4", str(calc.get("args", {})))

    def test_demo_chinese_multiply(self) -> None:
        async def run() -> str:
            agent = TinyAgent(DemoProvider())
            return await agent.run("请计算 6 乘 7")

        answer = asyncio.run(run())
        self.assertIn("42", answer)


if __name__ == "__main__":
    unittest.main()
