# vLLM 云部署 Gemma 4 并暴露 OpenAI 兼容 API

> - **发布日期**：2026-04-13
> - **所属合集**：01 · AI 项目实战教程
> - **资料类型**：原理文档 + 实战部署手册（Markdown & PDF 双版本）
> - **B 站视频**：[榨干 RTX 5090 显存！vLLM 极速部署 Gemma 4 打造私人全模态 API](https://www.bilibili.com/video/BV1XNQ4BsEJw)

本目录介绍如何使用 vLLM 在云端服务器（AutoDL）部署谷歌最新的多模态开源大模型 Gemma 4，并通过 OpenAI 兼容 API 暴露给本地项目调用。

## 文档清单

| 编号 | Markdown 原文 | PDF 排版版 | 说明 |
|:----:|---------------|------------|------|
| 01 | [01-vLLM原理讲解.md](./01-vLLM原理讲解.md) | [01-vLLM原理讲解.pdf](./01-vLLM原理讲解.pdf) | 系统讲解 PagedAttention、KV Cache 优化与显存共享机制 |
| 02 | [02-vLLM服务器部署Gemma4.md](./02-vLLM服务器部署Gemma4.md) | [02-vLLM服务器部署Gemma4.pdf](./02-vLLM服务器部署Gemma4.pdf) | 手把手从租服务器、SSH 连接、CUDA 12.9 环境配置到一键启动与本地 API 接入全流程 |

## 核心技术要点

1. **PagedAttention**：借鉴操作系统虚拟内存分页机制，解决 KV Cache 的显存碎片化和浪费问题。
2. **CUDA 12.9 环境配置**：Gemma 4 需要 vLLM nightly 版本，演示了如何在国内网络环境下高效配置。
3. **OpenAI 兼容 API**：部署后可直接使用 OpenAI SDK / LangChain / LlamaIndex 等框架调用。
4. **多模态能力**：文本生成、图像理解、音频处理、视频理解、推理模式、工具调用全覆盖。

## 硬件参考

- **推荐配置**：RTX 5090 32GB 显存，部署 `gemma-4-E4B-it`（40 亿参数）绰绰有余。
- **踩坑记录**：31B 量化版在 32GB 显存下因 PyTorch 缺乏原生 4-bit 容器导致 OOM，不建议在此级别显存强行部署。

## 目录结构

```text
260413-vLLM云部署Gemma4与API服务/
├── README.md
├── 01-vLLM原理讲解.md
├── 01-vLLM原理讲解.pdf
├── 02-vLLM服务器部署Gemma4.md
└── 02-vLLM服务器部署Gemma4.pdf
```
