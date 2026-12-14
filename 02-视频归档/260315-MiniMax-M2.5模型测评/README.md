# MiniMax M2.5 模型能力测评

> - **发布日期**：2026-03-15
> - **资料类型**：实测源码 · 提示词 · HTML/PDF 报告成品 · 自制理论讲义
> - **B 站视频**：[价格只要海外 1/10？Claude Code / OpenClaw 换底 MiniMax M2.5 实测全自动财报 Agent！](https://www.bilibili.com/video/BV1Mrw8z9E85)

本目录收录对 MiniMax M2.5 模型的多场景能力测评资料，包含实测代码、原始提示词、生成报告成品与原创理论讲解 PPT。

## 实测项目

| 编号 | 目录 / 文件 | 说明 |
|:----:|-------------|------|
| 01 | [01-ClaudeCode数据分析/](./01-ClaudeCode数据分析/) | Claude Code 模式下的数据清洗、图表绘制源码、测试输入表格与 [HTML 报告成品](./01-ClaudeCode数据分析/data/output/finance_analysis_report.html)（已移除与 HTML/Markdown 重复的导出 PDF 副本） |
| 02 | [02-OpenClaw财报分析/](./02-OpenClaw财报分析/) | OpenClaw 财报分析[提示词](./02-OpenClaw财报分析/财报分析提示词.md)与实测[生成财报报告.pdf](./02-OpenClaw财报分析/生成财报报告.pdf) |
| 参考 | [参考资料/MiniMax-M2.5理论讲解.pptx](./参考资料/MiniMax-M2.5理论讲解.pptx) | 本期视频配套原创理论讲解 PPT |

> 注：`01-ClaudeCode数据分析/.claude/.claude.json` 中的 `MINIMAX_API_KEY` 已替换为占位符，本地复现时请填入你自己的 API Key。

## 延伸论文参考（官方原链）

> 为保持仓库轻量，第三方公开论文 PDF 不再随仓库存放，可直接查阅官方原链：

- **MiniMax-M1 论文**：*MiniMax-M1: Scaling Test-Time Compute Efficiently with Lightning Attention* — [arXiv:2506.13585](https://arxiv.org/abs/2506.13585)
- **长上下文衰减论文**：*Lost in the Middle: How Language Models Use Long Contexts* — [arXiv:2307.03172](https://arxiv.org/abs/2307.03172)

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
    └── MiniMax-M2.5理论讲解.pptx
```
