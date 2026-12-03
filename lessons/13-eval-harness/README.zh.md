# 第 13 课 — 评测脚手架

第 10 课做了最简通过/失败循环。本课升级为**数据集驱动的 harness**：每一行同时校验应触发的**工具名**与最终答案上的正则。

由 `lessons/INDEX.zh.md` / CI 引用；纯文档，无运行时 API。

| 字段 | 含义 |
|------|------|
| `id` | 稳定用例名（方便 CI 日志） |
| `task` | 交给 Agent 的提示 |
| `expectTools` | 必须出现的工具名（空数组 = 不得调用工具） |
| `expectAnswer` | 对答案字符串打分的正则 |

`scratch.mjs` 用确定性 Mock Agent 跑四组用例（算术、时间、定义、空提示拒答），任一失败即以**非零退出码**结束——与 CI 期望一致。

## 为什么重要

生产环境里的 Agent 会漂移。能离线跑的 harness 能在接真模型之前抓住「忘了调计算器」「不经工具就瞎答」这类问题。

## 运行

```bash
node scratch.mjs
```

## 毕业

给 `DATASET` 加你自己的任务，再把 `runAgent` 换成 `TinyAgent` + `DemoProvider`（或真模型），评分循环不用改。
