# 第 04 课 — 记忆

| 层级 | 含义 | TinyAgent |
|------|------|-----------|
| 短期 | 最近几轮 | `MessageMemory` |
| 长期 | 压缩后的要点 | `SummaryMemory` |

短期准确但费 token；长期省 token但会丢细节。

## 运行

```bash
node scratch.mjs
```

## 下一课

**第 05 课 — 反思**。实现见 `core/src/memory.ts`。
