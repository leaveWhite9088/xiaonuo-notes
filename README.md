# XiaoNuo-Notes

B站「[圣徒城的小诺](https://space.bilibili.com/150452545)」全部 **24 期**已发布技术视频的**原始测试题、模型实测成品源码、客观榜单数据与保姆级实战教程**归档。

> - **收录原则**：只放观众可直接核验与复现的试题、代码、成品和教程；未公开的新版私榜隐藏题库及视频制作中间文件不入库。

## 仓库结构导览

- **[01-AI项目实战教程](./01-AI%E9%A1%B9%E7%9B%AE%E5%AE%9E%E6%88%98%E6%95%99%E7%A8%8B)**（3 期）：大模型本地微调、私有知识库搭建、vLLM 多模态云端部署等从零到一实战教程。
- **[02-AI大模型底座测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84)**（10 期，9 个资料目录）：单模型深度实测（MiniMax M2.5/M2.7/M3/M3.1/M4、美团 LongCat 2.0、Kimi K3.1 Pro、GLM-5.4）及后训练原理实验复现。
- **[03-VibeCoding与模型横评](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84)**（11 期，10 个资料目录）：AI 编程工具配置、Coding Plan 速率压测、Harness 范式拆解、10 模型复刻 B 站横评、31 款大模型四维大考、Gemini 4 家族选型及国产算力与六大国模架构拆解。

---

## 视频合集索引

### 01 · AI 项目从零到一：全流程实战详解

| 发布日期 | 主题与资料入口 | 资料类型 | B站视频 | 简介 |
|:--------:|----------------|:--------:|:-------:|------|
| 251018 | [LLaMA-Factory 零代码 LoRA 微调](./01-AI%E9%A1%B9%E7%9B%AE%E5%AE%9E%E6%88%98%E6%95%99%E7%A8%8B/251018-LLaMA-Factory%E9%9B%B6%E4%BB%A3%E7%A0%81LoRA%E5%BE%AE%E8%B0%83) | 教程 | [BV1NvWxzZEqX](https://www.bilibili.com/video/BV1NvWxzZEqX) | 使用 LLaMA-Factory 可视化工具对 7B 模型进行零代码 LoRA 微调 |
| 260108 | [RagFlow + LM Studio 本地知识库](./01-AI%E9%A1%B9%E7%9B%AE%E5%AE%9E%E6%88%98%E6%95%99%E7%A8%8B/260108-RagFlow%E4%B8%8ELMStudio%E6%9C%AC%E5%9C%B0%E7%9F%A5%E8%AF%86%E5%BA%93) | 系列教程 · 代码 | [BV1n2iQBzEHn](https://www.bilibili.com/video/BV1n2iQBzEHn) | 100% 本地化私有知识库与智能客服搭建，含 5 篇系列教程及配套代码 |
| 260413 | [vLLM 云部署 Gemma 4 与 API 服务](./01-AI%E9%A1%B9%E7%9B%AE%E5%AE%9E%E6%88%98%E6%95%99%E7%A8%8B/260413-vLLM%E4%BA%91%E9%83%A8%E7%BD%B2Gemma4%E4%B8%8EAPI%E6%9C%8D%E5%8A%A1) | 原理 · 教程 | [BV1XNQ4BsEJw](https://www.bilibili.com/video/BV1XNQ4BsEJw) | 单卡 RTX 5090 云端部署 Gemma 4 多模态模型并暴露 OpenAI 兼容 API（含 PDF） |

### 02 · AI 大模型底座：原理与实战

| 发布日期 | 主题与资料入口 | 资料类型 | B站视频 | 简介 |
|:--------:|----------------|:--------:|:-------:|------|
| 260315 | [MiniMax M2.5 模型测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/260315-MiniMax-M2.5%E6%A8%A1%E5%9E%8B%E6%B5%8B%E8%AF%84) | 源码 · 提示词 · 论文 | [BV1Mrw8z9E85](https://www.bilibili.com/video/BV1Mrw8z9E85) | Claude Code 数据分析源码、OpenClaw 财报分析提示词与报告、理论 PPT 及论文 |
| 260318 | [MiniMax M2.7 模型测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/260318-MiniMax-M2.7%E6%A8%A1%E5%9E%8B%E6%B5%8B%E8%AF%84) | 提示词 · 数据 · 报告 | [BV1tuwezwEhY](https://www.bilibili.com/video/BV1tuwezwEhY) | 数据分析输入、财报分析提示词与 PDF 成品、个人助理与全栈测试 Prompt |
| 260513 | [马嘉祺 Bug 与稀疏 Token 遗忘复现](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/260513-%E9%A9%AC%E5%98%89%E7%A5%BABug%E4%B8%8E%E7%A8%80%E7%96%8FToken%E9%81%97%E5%BF%98%E5%A4%8D%E7%8E%B0) | 复现源码 · 图表 | [BV1jE516ZE74](https://www.bilibili.com/video/BV1jE516ZE74) | 探究 SFT 稀疏 Token 退化机制，复现 MiniMax「马嘉祺」与 Qwen2.5「迷失传奇」问题 |
| 260624 | [MiniMax M3 模型测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/260624-MiniMax-M3%E6%A8%A1%E5%9E%8B%E6%B5%8B%E8%AF%84) | 成品 HTML · 清单 | [BV1Q6jR6HEHp](https://www.bilibili.com/video/BV1Q6jR6HEHp) | 国产大模型月报、沈阳方城三日游攻略 HTML 成品及对应 Skill/MCP 清单 |
| 260715 | [美团 LongCat 2.0 模型测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/260715-%E7%BE%8E%E5%9B%A2LongCat-2.0%E6%A8%A1%E5%9E%8B%E6%B5%8B%E8%AF%84) | 试题 · HTML · 源码 | [BV1YUNe6KEsp](https://www.bilibili.com/video/BV1YUNe6KEsp) | 前端落地页 HTML、办公检索 Prompt 与报告、Django 跨代后端迁移项目与报告 |
| 260817 | MiniMax Code CLI 深度体验 | 纯实机视频 | [BV17gbe6vEDh](https://www.bilibili.com/video/BV17gbe6vEDh) | MiniMax Code CLI 驱动 M3 跑多引擎 OCR 对比与本地 VL 部署（纯实机演示，无附带源码） |
| 261007 | [MiniMax M3.1 自动生成 80 秒纪录片](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/261007-MiniMax-M3.1%E8%87%AA%E5%8A%A8%E7%94%9F%E6%88%9080%E7%A7%92%E7%BA%AA%E5%BD%95%E7%89%87) | 提示词 · 源码 · 参数 | [BV1r2pM6pEQs](https://www.bilibili.com/video/BV1r2pM6pEQs) | 7 张原图 + 三轮迭代提示词自动生成 80 秒纪录片，含渲染混音源码、原图与 API 参数留档 |
| 261029 | [Kimi K3.1 Pro 模型测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/261029-Kimi-K3.1-Pro%E6%A8%A1%E5%9E%8B%E6%B5%8B%E8%AF%84) | 试题 · HTML · 榜单 | [BV1Zpsf6ZEPF](https://www.bilibili.com/video/BV1Zpsf6ZEPF) | 机械键盘 3D 爆炸图与 Three.js 奔马多模型对比试题和 HTML 成品 + 34 模型私榜完整成绩表 |
| 261125 | [GLM-5.4 模型测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/261125-GLM-5.4%E6%A8%A1%E5%9E%8B%E6%B5%8B%E8%AF%84) | 成品 HTML | [BV1u6yzzsE3w](https://www.bilibili.com/video/BV1u6yzzsE3w) | GLM-5.4 与 DeepSeek V4.1 Flash 同题三份「瓶中海洋」WebGL HTML 成品与成绩摘要 |
| 261204 | [MiniMax M4 模型测评](./02-AI%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%BA%95%E5%BA%A7%E6%B5%8B%E8%AF%84/261204-MiniMax-M4%E6%A8%A1%E5%9E%8B%E6%B5%8B%E8%AF%84) | 试题 · HTML · 游戏源码 | [BV1zXkpzWErH](https://www.bilibili.com/video/BV1zXkpzWErH) | 13 项极限前端原始试题与单文件可玩成品 + H3 预告片纯前端复刻 + Godot 像素塔防源码 + 群友作品 |

### 03 · AI 时代编程新范式：Vibe Coding

| 发布日期 | 主题与资料入口 | 资料类型 | B站视频 | 简介 |
|:--------:|----------------|:--------:|:-------:|------|
| 251113 | [Claude Code 低价接入与工具箱对比](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/251113-ClaudeCode%E4%BD%8E%E4%BB%B7%E6%8E%A5%E5%85%A5%E4%B8%8E%E5%B7%A5%E5%85%B7%E7%AE%B1%E5%AF%B9%E6%AF%94) | 配置指南 | [BV1wJCtBxEVa](https://www.bilibili.com/video/BV1wJCtBxEVa) | AI 编程工具横评与 Claude Code 低成本接入国产模型配置方案 |
| 260211 | [Vibe Coding 工具与 Coding Plan 对比](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/260211-VibeCoding%E5%B7%A5%E5%85%B7%E4%B8%8ECodingPlan%E5%AF%B9%E6%AF%94) | 演进笔记 | [BV1jVcbzcExQ](https://www.bilibili.com/video/BV1jVcbzcExQ) | 主流大模型演进复盘与 2026 年初 Vibe Coding 工具/套餐选型笔记 |
| 260306 | [大模型一轮直出 B 站首页横评](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/260306-%E5%A4%A7%E6%A8%A1%E5%9E%8B%E4%B8%80%E8%BD%AE%E7%9B%B4%E5%87%BAB%E7%AB%99%E9%A6%96%E9%A1%B5%E6%A8%AA%E8%AF%84) | 报告网页 · 源码 | [BV196PxzREHe](https://www.bilibili.com/video/BV196PxzREHe) | 主流大模型百字人话一轮直出 B 站首页横评，含离线报告网页、模型源码与评测工具 |
| 260401 | [国内 CodingPlan 速率压测横评](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/260401-%E5%9B%BD%E5%86%85CodingPlan%E9%80%9F%E7%8E%87%E5%8E%8B%E6%B5%8B%E6%A8%AA%E8%AF%84) | 交互报告 HTML | [BV14E9EBhEvT](https://www.bilibili.com/video/BV14E9EBhEvT) | 9 大平台 100/1K/10K/100K 多上下文 TTFT/TPS 与昼夜波动压测报告 |
| 260521 | [Harness 工程范式拆解](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/260521-Harness%E5%B7%A5%E7%A8%8B%E8%8C%83%E5%BC%8F%E6%8B%86%E8%A7%A3) | 要点整理 | [BV1CmLh6vEoR](https://www.bilibili.com/video/BV1CmLh6vEoR) | 从 MCP、协议、子代理到生命周期钩子拆解 CLI 编程 Agent 的 Harness 工程范式 |
| 260619 | [2026 上半年 AI 模型演进复盘](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/260619-2026%E4%B8%8A%E5%8D%8A%E5%B9%B4AI%E6%A8%A1%E5%9E%8B%E6%BC%94%E8%BF%9B%E5%A4%8D%E7%9B%98) | 调研数据 · 演示源码 | [BV17kj669EX9](https://www.bilibili.com/video/BV17kj669EX9) | 2026 上半年全球模型榜单、套餐定价与社区口碑调研数据及交互演示源码 |
| 260914 | [B 站首页复刻十模型横评（上篇）](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/260914-B%E7%AB%99%E9%A6%96%E9%A1%B5%E5%A4%8D%E5%88%BB%E5%8D%81%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84) | 试题 · 源码 · 榜单 | [BV1fwY165EaX](https://www.bilibili.com/video/BV1fwY165EaX) | 10 款大模型用「一次直出 / 对抗多轮」复刻 B 站首页，含提示词、离线榜单与 20 份冻结源码 |
| 260923 | [AI 编程真实体验与选型心得（下篇）](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/260914-B%E7%AB%99%E9%A6%96%E9%A1%B5%E5%A4%8D%E5%88%BB%E5%8D%81%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84) | 关联上篇目录 | [BV1PKh86zEhX](https://www.bilibili.com/video/BV1PKh86zEhX) | 与 260914 为同轮 10 模型实测上下篇，分享开发体验与选型心得（配套源码与榜单见上篇目录） |
| 261016 | [全球 31 款大模型真实开发大考](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/261016-%E5%85%A8%E7%90%8331%E6%AC%BE%E5%A4%A7%E6%A8%A1%E5%9E%8B%E7%9C%9F%E5%AE%9E%E5%BC%80%E5%8F%91%E5%A4%A7%E8%80%83) | 四维真题 · 完整榜单 | [BV1fNJQ6bEGJ](https://www.bilibili.com/video/BV1fNJQ6bEGJ) | 全球 31 款大模型前端/后端/全栈 Debug/Agent 四道原始真题 + 严审重评完整成绩表 |
| 261120 | [Gemini 4 家族实测与选型指南](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/261120-Gemini-4%E5%AE%B6%E6%97%8F%E5%AE%9E%E6%B5%8B%E4%B8%8E%E9%80%89%E5%9E%8B%E6%8C%87%E5%8D%97) | 对比试题 · 摘要 | [BV1wAyWzvEoo](https://www.bilibili.com/video/BV1wAyWzvEoo) | Gemini 4 四兄弟（Neon/Hydrogen/Argon/Carbon）代码生视频两档原始试题与四维成绩摘要 |
| 261211 | [国产算力瓶颈与六大国模架构拆解](./03-VibeCoding%E4%B8%8E%E6%A8%A1%E5%9E%8B%E6%A8%AA%E8%AF%84/261211-%E5%9B%BD%E4%BA%A7%E7%AE%97%E5%8A%9B%E7%93%B6%E9%A2%88%E4%B8%8E%E5%85%AD%E5%A4%A7%E5%9B%BD%E6%A8%A1%E6%9E%B6%E6%9E%84%E6%8B%86%E8%A7%A3) | 数据来源 · 论文索引 | [BV1msCozeE9w](https://www.bilibili.com/video/BV1msCozeE9w) | 2026 国产算力数据、DeepSeek × 昇腾国产化开源生态与六大国模技术报告/开源权重全链接索引 |

---

## 目录命名与使用说明

- **命名规范**：全部目录统一采用 `YYMMDD-主题名` 格式，日期与 B 站实际发布日期一一对应；目录内部按 `01-`、`02-`、`03-` 数字编号顺序排列。
- **即开即看**：所有单文件 `.html` 成品与离线报告网页（如 `01-报告网页/index.html`、`report.html`、`evaluation/index.html`）克隆或下载后均支持直接用浏览器双击打开。
- **问题交流**：如有复现问题或交流建议，欢迎前往对应 B 站视频评论区留言。

## 仓库目录树

```text
XiaoNuo-Notes/
├── README.md
├── 01-AI项目实战教程/
│   ├── 251018-LLaMA-Factory零代码LoRA微调/
│   ├── 260108-RagFlow与LMStudio本地知识库/
│   └── 260413-vLLM云部署Gemma4与API服务/
├── 02-AI大模型底座测评/
│   ├── 260315-MiniMax-M2.5模型测评/
│   ├── 260318-MiniMax-M2.7模型测评/
│   ├── 260513-马嘉祺Bug与稀疏Token遗忘复现/
│   ├── 260624-MiniMax-M3模型测评/
│   ├── 260715-美团LongCat-2.0模型测评/
│   ├── 261007-MiniMax-M3.1自动生成80秒纪录片/
│   ├── 261029-Kimi-K3.1-Pro模型测评/
│   ├── 261125-GLM-5.4模型测评/
│   └── 261204-MiniMax-M4模型测评/
└── 03-VibeCoding与模型横评/
    ├── 251113-ClaudeCode低价接入与工具箱对比/
    ├── 260211-VibeCoding工具与CodingPlan对比/
    ├── 260306-大模型一轮直出B站首页横评/
    ├── 260401-国内CodingPlan速率压测横评/
    ├── 260521-Harness工程范式拆解/
    ├── 260619-2026上半年AI模型演进复盘/
    ├── 260914-B站首页复刻十模型横评/
    ├── 261016-全球31款大模型真实开发大考/
    ├── 261120-Gemini-4家族实测与选型指南/
    └── 261211-国产算力瓶颈与六大国模架构拆解/
```
