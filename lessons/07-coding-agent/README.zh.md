# 第 07 课 — 编程 Agent

在 `sandbox/` 内提供 `write_file`、`read_file`。所有路径必须落在沙箱目录下。

## 运行

```bash
node scratch.mjs
```

会创建并读取 `sandbox/hello.txt`。

## 安全要点

`path.resolve` + 前缀校验，拒绝模型给出的越界路径。

## 下一课

**第 08 课 — 浏览器 Agent**。
