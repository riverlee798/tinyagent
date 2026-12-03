# tinyagent vs agent frameworks

| | **tinyagent** | Typical frameworks (LangChain, etc.) |
|--|---------------|--------------------------------------|
| Goal | Teach the **control loop** | Ship apps fast with batteries |
| Core size | ~575 LOC you can read | Large surface area |
| First run | `DemoProvider` / mocks, **no API key** | Usually needs a provider key |
| Protocol | Explicit `<thought>` / `<tool_call>` / `<final_answer>` | Often hidden behind helpers |
| When to use | Learning, interviews, forks, classrooms | Production orchestration, integrations |

**Rule of thumb:** learn the loop with tinyagent, then adopt a framework when you need connectors, memory stores, and ops—not before.

Try: https://riverlee798.github.io/tinyagent/?preset=zhAgent&autorun=1#playground  
Repo: https://github.com/riverlee798/tinyagent
