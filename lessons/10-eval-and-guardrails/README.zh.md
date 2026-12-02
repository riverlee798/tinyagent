# 第 10 课 — 评测与护栏

## 迷你评测

- 数据集：`{ id, task, expect }`
- 跑 Agent，用正则判对错
- 统计通过率；`scratch.mjs` 失败时 `exit 1` 便于 CI

## 护栏

- `maxSteps` 防死循环
- `ToolRegistry` 限定能力
- 解析失败时追加修复提示
- 工具内做网络/路径安全（参考 `http_get`）

## 运行

```bash
node scratch.mjs
```

## 结业

回到 `lessons/INDEX.md`，然后在 core 里接上真实 LLM。
