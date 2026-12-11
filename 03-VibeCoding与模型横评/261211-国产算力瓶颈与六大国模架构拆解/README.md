# 2026 国产算力瓶颈与大模型架构变局：从华为昇腾到六大国模的突围路线

> - **发布日期**：2026-12-11
> - **所属合集**：03 · Vibe Coding 与模型横评
> - **资料类型**：数据来源 · 技术报告 · 开源仓库索引
> - **B 站视频**：[【万字拆解】2026国产算力瓶颈与大模型架构变局：从华为昇腾到六大国模的突围路线](https://www.bilibili.com/video/BV1msCozeE9w)

本目录收录本期视频引用的全部一手数据源、推理算力基准平台、DeepSeek × 华为昇腾国产化开源生态、六大国产旗舰模型（Kimi K3 / K3.1 Pro、Qwen 4、MiniMax M4、DeepSeek V4.1 Flash & Engram、Step 5、GLM 5.4）的技术报告与开源仓库，以及海外对照与第三方评测榜链接，按视频时间轴分段整理，方便观众逐项核验与延伸阅读。

## 一、算力规模与全球芯片数据（01:54 – 11:18）
- **IDC 中国（《2026 年中国人工智能计算力发展评估报告》联合发布方）**：[https://www.idc.com/cn](https://www.idc.com/cn)
- **浪潮信息（《2026 年中国人工智能计算力发展评估报告》联合发布方）**：[https://www.ieisystem.com](https://www.ieisystem.com)
- **Epoch AI 全球 AI 芯片进口与本土产能数据库**：[https://epoch.ai/data/ai-chip-imports](https://epoch.ai/data/ai-chip-imports)
- **Epoch AI 数据库（H100 等效算力视图）**：[https://epoch.ai/data/ai-chip-imports?view=graph&tab=h100_equivalents](https://epoch.ai/data/ai-chip-imports?view=graph&tab=h100_equivalents)
- **TrendForce 集邦咨询**：[https://www.trendforce.com/](https://www.trendforce.com/)
- **SemiAnalysis InferenceX 推理硬件基准平台**：[https://inferencex.semianalysis.com/](https://inferencex.semianalysis.com/)
- **SemiAnalysis InferenceX GitHub 仓库**：[https://github.com/SemiAnalysisAI/InferenceX](https://github.com/SemiAnalysisAI/InferenceX)

## 二、DeepSeek × 华为昇腾国产化开源生态（11:18 – 14:32）
- **DeepSeek GitHub 官方开源主页**：[https://github.com/deepseek-ai](https://github.com/deepseek-ai)
- **DeepGEMM-Ascend（面向昇腾重写的矩阵计算库）**：[https://github.com/deepseek-ai/DeepGEMM-Ascend](https://github.com/deepseek-ai/DeepGEMM-Ascend)
- **DeepEP-Ascend（面向昇腾重写的专家并行通信库）**：[https://github.com/deepseek-ai/DeepEP-Ascend](https://github.com/deepseek-ai/DeepEP-Ascend)
- **TileLang（底层算子编程语言）**：[https://github.com/tile-ai/tilelang](https://github.com/tile-ai/tilelang)

## 三、六大国产旗舰模型：技术报告、博客与开源仓库（14:32 – 30:48）

### 月之暗面 Kimi K3 / K3.1 Pro
- **Kimi K3 技术报告（arXiv）**：[https://arxiv.org/abs/2607.24653](https://arxiv.org/abs/2607.24653)
- **Kimi K3.1 Pro 官方博客**：[https://www.kimi.com/blog/kimi-k3-1](https://www.kimi.com/blog/kimi-k3-1)
- **Kimi K3 开源权重（Hugging Face）**：[https://huggingface.co/moonshotai/Kimi-K3](https://huggingface.co/moonshotai/Kimi-K3)
- **Kimi K3.1 Pro（Hugging Face）**：[https://huggingface.co/moonshotai/Kimi-K3.1-Pro](https://huggingface.co/moonshotai/Kimi-K3.1-Pro)

### 阿里千问 Qwen 4 系列
- **Qwen 4 官方 GitHub 仓库（含架构报告与对照实验）**：[https://github.com/QwenLM/Qwen4](https://github.com/QwenLM/Qwen4)
- **Qwen 官方主页**：[https://qwen.ai](https://qwen.ai)
- **Qwen4-35B-A3B 开源权重（Apache 2.0，Hugging Face）**：[https://huggingface.co/Qwen/Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B)

### MiniMax M4
- **MiniMax-M4 技术报告（arXiv）**：[https://arxiv.org/abs/2612.11484](https://arxiv.org/abs/2612.11484)
- **MiniMax-M4 官方 GitHub 仓库**：[https://github.com/MiniMax-AI/MiniMax-M4](https://github.com/MiniMax-AI/MiniMax-M4)
- **MFlashKV 显存/固态硬盘分层存储系统（GitHub）**：[https://github.com/MiniMax-AI/MFlashKV](https://github.com/MiniMax-AI/MFlashKV)

### DeepSeek V4.1 Flash 1017 & Engram
- **DeepSeek-V4.1-Flash 技术报告（arXiv）**：[https://arxiv.org/abs/2609.19969](https://arxiv.org/abs/2609.19969)
- **DeepSeek Engram 条件记忆模块论文（arXiv）**：[https://arxiv.org/abs/2601.07372](https://arxiv.org/abs/2601.07372)
- **DeepSeek-V4.1-Flash 开源权重（Hugging Face）**：[https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash)
- **DeepSeek-V4.1-Flash-1017 开源权重（Hugging Face）**：[https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017)

### 阶跃星辰 Step 5
- **Step 5 正式版官方技术博客**：[https://www.stepfun.com/blog/step-5](https://www.stepfun.com/blog/step-5)
- **Step 5 官方介绍页**：[https://www.stepfun.com/step-5](https://www.stepfun.com/step-5)

### 智谱 GLM 5.4
- **GLM 5.4 循环 Transformer 官方技术博客**：[https://z.ai/blog/glm-5.4](https://z.ai/blog/glm-5.4)

## 四、海外开源对照与第三方评测榜（30:48 – 32:32）
- **Meta Muse Spark Open（Hugging Face）**：[https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B](https://huggingface.co/meta-models/Muse-Spark-Open-816B-A42B)
- **Artificial Analysis 综合智能指数榜**：[https://artificialanalysis.ai/indexes](https://artificialanalysis.ai/indexes)
- **Terminal-Bench 终端工程评测官网**：[https://www.tbench.ai/](https://www.tbench.ai/)
