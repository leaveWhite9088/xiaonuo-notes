# MiniMax M2.5 模型能力测评

> - **发布日期**：2026-03-15
> - **所属合集**：02 · AI 大模型底座测评
> - **资料类型**：实测源码 · 提示词 · 报告成品 · 论文参考
> - **B 站视频**：[价格只要海外 1/10？Claude Code / OpenClaw 换底 MiniMax M2.5 实测全自动财报 Agent！](https://www.bilibili.com/video/BV1Mrw8z9E85)

本目录收录对 MiniMax M2.5 模型的多场景能力测评资料，包含实测代码、提示词、生成报告成品及底层架构参考论文。

## 实测项目

| 编号 | 目录 / 文件 | 说明 |
|:----:|-------------|------|
| 01 | [01-ClaudeCode数据分析/](./01-ClaudeCode数据分析/) | Claude Code 模式下的数据清洗、图表绘制与 PDF 报告生成源码与测试数据 |
| 02 | [02-OpenClaw财报分析/](./02-OpenClaw财报分析/) | OpenClaw 财报分析[提示词](./02-OpenClaw财报分析/财报分析提示词.md)与实测[生成财报报告.pdf](./02-OpenClaw财报分析/生成财报报告.pdf) |
| 参考 | [参考资料/](./参考资料/) | [MiniMax-M2.5理论讲解.pptx](./参考资料/MiniMax-M2.5理论讲解.pptx)、MiniMax-M1 论文与 *Lost in the Middle* 论文 |

> 注：`01-ClaudeCode数据分析/.claude/.claude.json` 中的 `MINIMAX_API_KEY` 已替换为占位符，本地复现时请填入你自己的 API Key。

## 目录结构

```text
260315-MiniMax-M2.5模型测评/
├── README.md
├── 01-ClaudeCode数据分析/
│   ├── CLAUDE.md
│   ├── .claude/
│   ├── data/
│   ├── phase1_data_processing.py
│   ├── phase2_chart_generation.py
│   └── generate_pdf.py
├── 02-OpenClaw财报分析/
│   ├── 财报分析提示词.md
│   └── 生成财报报告.pdf
└── 参考资料/
    ├── MiniMax-M2.5理论讲解.pptx
    ├── MiniMax-M1 Scaling Test-Time Compute Efficiently with Lightning Attention.pdf
    └── Lost in the Middle How Language Models Use Long Contexts.pdf
```
