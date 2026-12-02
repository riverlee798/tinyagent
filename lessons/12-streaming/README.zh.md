# 第 12 课 — 流式灌入循环

流式**不会**换掉 Agent 循环。模型仍输出相同标签；只是先收到 completion 的**前缀**，直到 `</tool_call>` 或 `</final_answer>` 闭合。

| 阶段 | 流什么 | 宿主做什么 |
|------|--------|------------|
| 体验 | 屏幕上渐显文本 | 节流刷新；可取消 |
| 解析 | 缓冲区变长 | 闭合标签后再 regex/JSON |
| 工具 | 完整 `<tool_call>` | JSON 合法后再 execute |

`scratch.mjs` 把 mock 回复拆成词级 chunk，单行预览更新，再用与阻塞 `complete()` 相同的解析逻辑。

## 运行

```bash
node scratch.mjs
```

## 结业

**00–12** 走完。扫一眼 [`lessons/INDEX.zh.md`](../INDEX.zh.md)，`npm run build:core` 后即可换真模型。