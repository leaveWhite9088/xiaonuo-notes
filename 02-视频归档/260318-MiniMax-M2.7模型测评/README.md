# MiniMax M2.7 模型能力测评

> - **发布日期**：2026-03-18
> - **所属合集**：02 · AI 大模型底座测评
> - **资料类型**：测试提示词 · 输入数据 · 报告成品
> - **B 站视频**：[国产 Agent 天花板？M2.7 内测实测，四个硬核 Demo 说话](https://www.bilibili.com/video/BV1tuwezwEhY)

本目录收录对 MiniMax M2.7 模型进行多场景能力测评的完整测试 Prompt、原始输入数据与实测成品报告。

## 测试项目

| 编号 | 目录 / 文件 | 说明 |
|:----:|-------------|------|
| 01 | [01-ClaudeCode数据分析/](./01-ClaudeCode数据分析/) | Claude Code 模式下的数据采集、清洗分析与报告生成任务（含 `CLAUDE.md` 与原始表格数据） |
| 02 | [02-OpenClaw财报分析/](./02-OpenClaw财报分析/) | OpenClaw 财报分析[提示词](./02-OpenClaw财报分析/财报分析提示词.md)与实测生成的 2 份 PDF 报告 |
| 03 | [03-个人助理测试Prompt.md](./03-个人助理测试Prompt.md) | Round 0–3 多轮日程冲突与指令遵从压力测试 Prompt |
| 04 | [04-全栈开发测试Prompt.md](./04-全栈开发测试Prompt.md) | 冷启动接手存量代码与全栈闭环开发测试 Prompt |

> 注：`01-ClaudeCode数据分析/.claude/.claude.json` 中的 `MINIMAX_API_KEY` 已替换为占位符，本地复现时请填入你自己的 API Key。

## 目录结构

```text
260318-MiniMax-M2.7模型测评/
├── README.md
├── 01-ClaudeCode数据分析/
│   ├── CLAUDE.md
│   ├── .claude/
│   └── data/
├── 02-OpenClaw财报分析/
│   ├── 财报分析提示词.md
│   ├── 生成财报报告-1.pdf
│   └── 生成财报报告-2.pdf
├── 03-个人助理测试Prompt.md
└── 04-全栈开发测试Prompt.md
```
