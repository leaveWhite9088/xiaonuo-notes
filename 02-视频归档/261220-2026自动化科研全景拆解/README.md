# ⭐ 精品推荐 · 2026 计算机自动化科研全景拆解

> - **发布日期**：2026-12-20
> - **所属合集**：03 · Vibe Coding 与模型横评 · **镇馆精品长视频**
> - **资料类型**：开源项目 · 官方博客 · 论文资料总清单
> - **B 站视频**：[【万字拆解】AI 科研真能全自动发论文吗？2026 AI Research 与 AutoResearch 全景](https://www.bilibili.com/video/BV16kUWzrEua)

本目录收录本期 38 分钟深度视频提及的全部 **38 项开源仓库、官方博客与一手论文资料**，以及我们团队首次公开开源的多模型原生协作总线 **Harness Bus**。全部条目严格按视频叙事顺序与时间轴归类整理，方便观众逐项核验、拉取研究与延伸阅读。

---

## 一、我们团队开源的多模型原生协作总线（核心推荐）

### 1. Harness Bus（多模型原生 CLI 协作总线）
- **GitHub 仓库**：[https://github.com/leaveWhite9088/harness-bus](https://github.com/leaveWhite9088/harness-bus)
- **npm 包地址**：[https://www.npmjs.com/package/@leavewhite9088/harness-bus](https://www.npmjs.com/package/@leavewhite9088/harness-bus)
- **推荐安装方式**（直接发给任意编程 Agent）：
  > 请帮我全局安装 npm 包 "@leavewhite9088/harness-bus"（GitHub 仓库 leaveWhite9088/harness-bus），并按包内 SETUP_FOR_AI.md 完成初始化。
- **手动终端安装**：
  ```bash
  npm install -g @leavewhite9088/harness-bus
  hbus init
  ```
- **QQ 交流群**：`680994752`

---

## 二、开篇背景：数学形式化突破与学术投稿数据（01:38 – 08:07）

### 2. Anthropic / Levent Alpöge 黎曼猜想与广义黎曼猜想 Lean 4 形式化证明（社区精简版）
- **GitHub 仓库**：[https://github.com/lsernau/grh-lean](https://github.com/lsernau/grh-lean)
- **说明**：2026 年 11 月发布，含可读版与精简版 Lean 4 证明，已通过多款独立内核验证。

### 3. OpenAI 数学手稿与 Lean 4 形式化代码公开仓库（ERH / abc 猜想 / Schanuel 猜想等 12 篇）
- **GitHub 仓库**：[https://github.com/openai/math](https://github.com/openai/math)
- **说明**：2026 年 12 月公开，MIT 数学家 Andrew Sutherland 等人对其核心 Lean 4 模块进行了独立内核复验。

### 4. arXiv 官方政策博客（2025.10 CS 综述/立场论文新规 & 2026.10 每月限投 2 篇公告）
- **官方博客主页**：[https://blog.arxiv.org/](https://blog.arxiv.org/)
- **相关公告篇目**：
  - 《Attention Authors: Updated Practice for Review Articles and Position Papers in arXiv CS Category》（2025-10-31）
  - 《Fair Moderation, Equitable Access, and AI: arXiv's Updated Rate Limit Policy》（2026-10-01，记录 2026 年 9 月单月 40,363 篇新高）

---

## 三、三类论文边界：循环 Transformer 架构八年学术接力（08:07 – 12:16）

### 5. Universal Transformers（Google Brain, Dehghani 等, ICLR 2019）
- **arXiv 论文**：[https://arxiv.org/abs/1807.03819](https://arxiv.org/abs/1807.03819)

### 6. Looped Transformers as Programmable Computers（Giannou 等, ICML 2023）
- **arXiv 论文**：[https://arxiv.org/abs/2301.13196](https://arxiv.org/abs/2301.13196)

### 7. Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach（Jonas Geiping 等, 2025）
- **arXiv 论文**：[https://arxiv.org/abs/2502.05171](https://arxiv.org/abs/2502.05171)

---

## 四、第一步：提出 Idea 与文献构思（12:16 – 19:29）

### 8. Google AI Co-Scientist（开放式课题多代理文献深挖与假设生成）
- **arXiv 论文**：[https://arxiv.org/abs/2502.18864](https://arxiv.org/abs/2502.18864)
- **官方博客**：[https://research.google/blog/accelerating-scientific-breakthroughs-with-an-ai-co-scientist/](https://research.google/blog/accelerating-scientific-breakthroughs-with-an-ai-co-scientist/)

### 9. Stanford Chenglei Si 等：AI 科研构思与执行落差三部曲
- **① Can LLMs Generate Novel Research Ideas? A Large-Scale Human Study with 100+ NLP Researchers（2024.09）**：[https://arxiv.org/abs/2409.04109](https://arxiv.org/abs/2409.04109)
- **② The Ideation–Execution Gap: Execution Outcomes of LLM-Generated versus Human Research Ideas（2025.06）**：[https://arxiv.org/abs/2506.20803](https://arxiv.org/abs/2506.20803)
- **③ Towards Execution-Grounded Automated AI Research（2026.01）**：[https://arxiv.org/abs/2601.14525](https://arxiv.org/abs/2601.14525)
- **配套代码与数据仓库**：[https://github.com/NoviScl/AI-Researcher](https://github.com/NoviScl/AI-Researcher)

### 10. Google DeepMind AlphaEvolve（演化编码智能体与底层内核优化）
- **arXiv 论文**：[https://arxiv.org/abs/2506.13131](https://arxiv.org/abs/2506.13131)
- **官方博客**：[https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/](https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)

### 11. 西湖大学 DeepScientist（渐进式前沿科学发现）
- **arXiv 论文**：[https://arxiv.org/abs/2509.26603](https://arxiv.org/abs/2509.26603)
- **GitHub 仓库**：[https://github.com/ResearAI/DeepScientist](https://github.com/ResearAI/DeepScientist)

### 12. IdeaScientist: Orchestrating Agents for Grounded Scientific Ideation（2026.10）
- **arXiv 论文**：[https://arxiv.org/abs/2610.04074](https://arxiv.org/abs/2610.04074)
- **GitHub 仓库**：[https://github.com/jiarui-liu/IdeaScientist](https://github.com/jiarui-liu/IdeaScientist)

### 13. AI Research Agents Narrow Scientific Exploration（香港科技大学, 2026）
- **arXiv 论文**：[https://arxiv.org/abs/2605.27905](https://arxiv.org/abs/2605.27905)

### 14. A Cognitive Framework for Idea Diversity in Large Language Models（哥伦比亚商学院 Deng 等, 2026）
- **arXiv 论文**：[https://arxiv.org/abs/2602.20408](https://arxiv.org/abs/2602.20408)

---

## 五、第二步：自动化科研实验框架与海内外代表仓库（19:29 – 24:57）

### 15. Andrej Karpathy — autoresearch（单卡循环科研实验 Harness 代表）
- **GitHub 仓库**：[https://github.com/karpathy/autoresearch](https://github.com/karpathy/autoresearch)

### 16. Sakana AI — AI Scientist 系列与 The Agentic Scientist
- **AI-Scientist（v1）**：[https://github.com/SakanaAI/AI-Scientist](https://github.com/SakanaAI/AI-Scientist)
- **AI-Scientist-v2（Agentic Tree Search 树搜索实验）**：
  - arXiv：[https://arxiv.org/abs/2504.08066](https://arxiv.org/abs/2504.08066)
  - GitHub：[https://github.com/SakanaAI/AI-Scientist-v2](https://github.com/SakanaAI/AI-Scientist-v2)
- **Nature 发表版本（Towards end-to-end automation of AI research, 2026.03）**：[https://www.nature.com/articles/s41586-026-10265-5](https://www.nature.com/articles/s41586-026-10265-5)
- **The Agentic Scientist / AI-Scientist-v3（2026.10，转向人机协作把关）**：
  - 官方博客：[https://pub.sakana.ai/agentic-scientist/](https://pub.sakana.ai/agentic-scientist/)
  - arXiv：[https://arxiv.org/abs/2610.18933](https://arxiv.org/abs/2610.18933)
  - GitHub：[https://github.com/SakanaAI/AI-Scientist-v3](https://github.com/SakanaAI/AI-Scientist-v3)
- **Darwin Gödel Machine（Sakana AI & UBC, ICLR 2026）**：
  - arXiv：[https://arxiv.org/abs/2505.22954](https://arxiv.org/abs/2505.22954)
  - GitHub：[https://github.com/jennyzzt/dgm](https://github.com/jennyzzt/dgm)

### 17. Analemma — FARS（160 张 GPU 连续运行 17 天、公开 160+ 篇论文与日志）
- **官网与实时看板**：[https://analemma.ai/fars](https://analemma.ai/fars)
- **arXiv 论文（FARS: A Fully Automated Research System Deployed at Scale）**：[https://arxiv.org/abs/2606.31651](https://arxiv.org/abs/2606.31651)
- **代码与实验产物（GitLab）**：[https://gitlab.com/fars-a](https://gitlab.com/fars-a)
- **评审数据集（Hugging Face）**：[https://huggingface.co/datasets/analemma-ai/fars-a-reviews](https://huggingface.co/datasets/analemma-ai/fars-a-reviews)

### 18. 香港大学 HKUDS — AI-Researcher（自主科学创新全流程框架）
- **GitHub 仓库**：[https://github.com/HKUDS/AI-Researcher](https://github.com/HKUDS/AI-Researcher)
- **arXiv 论文**：[https://arxiv.org/abs/2505.18705](https://arxiv.org/abs/2505.18705)
- **项目主页**：[https://autoresearcher.github.io](https://autoresearcher.github.io)

### 19. 上海人工智能实验室 InternScience — InternAgent（自动化科研多智能体平台）
- **GitHub 仓库**：[https://github.com/InternScience/InternAgent](https://github.com/InternScience/InternAgent)
- **组织主页（含 InternAgents / ResearchClawBench 等）**：[https://github.com/InternScience](https://github.com/InternScience)

### 20. Stanford — Meta-Harness（模型 Harness 端到端优化, 2026.03）
- **arXiv 论文**：[https://arxiv.org/abs/2603.28052](https://arxiv.org/abs/2603.28052)
- **GitHub 仓库**：[https://github.com/stanford-iris-lab/meta-harness-tbench2-artifact](https://github.com/stanford-iris-lab/meta-harness-tbench2-artifact)

### 21. WecoAI — AIDE 2（Recursive self-improvement of AI research agents, 2026.09）
- **arXiv 论文**：[https://arxiv.org/abs/2609.26457](https://arxiv.org/abs/2609.26457)

---

## 六、社区参考工具（24:57 – 27:59 提及）

### 22. Ego-lite（Harness Bus 参考的 Skill 设计经验来源）
- **GitHub 仓库**：[https://github.com/citrolabs/ego-lite](https://github.com/citrolabs/ego-lite)

### 23. agent-cast（视频中提及的社区 CLI 互调 Skill 参考）
- **GitHub 仓库**：[https://github.com/KKKKhazix/khazix-skills/tree/main/agent-cast](https://github.com/KKKKhazix/khazix-skills/tree/main/agent-cast)

---

## 七、深度补充：多智能体交接失真、科研评测基准与论文写作研究（21:35 – 36:25 支撑文献）

### 24. MAST — Why Do Multi-Agent LLM Systems Fail?（UC Berkeley 等, 2025）
- **arXiv**：[https://arxiv.org/abs/2503.13657](https://arxiv.org/abs/2503.13657)
- **GitHub**：[https://github.com/multi-agent-systems-failure-taxonomy/MAST](https://github.com/multi-agent-systems-failure-taxonomy/MAST)

### 25. Handoff Debt: The Rediscovery Cost When Coding Agents Take Over Interrupted Tasks（2026.06）
- **arXiv**：[https://arxiv.org/abs/2606.02875](https://arxiv.org/abs/2606.02875)

### 26. The Handoff Tax: Continuing Non-Native Trajectories in LLM Agents（AWS Agentic AI, 2026.08）
- **arXiv**：[https://arxiv.org/abs/2608.24358](https://arxiv.org/abs/2608.24358)

### 27. Facts Without Rules: Boundary Metadata Collapse in Multi-Agent LLM Handoffs（UIUC, 2026.08）
- **arXiv**：[https://arxiv.org/abs/2608.29028](https://arxiv.org/abs/2608.29028)

### 28. Engineering Reliable Commit Gates for Agentic AI（证据来源与模型多样性门控, 2026.09）
- **arXiv**：[https://arxiv.org/abs/2609.10969](https://arxiv.org/abs/2609.10969)

### 29. Harness-Delta Attribution: Dissecting Gains from Harness Evolution（UT Austin, 2026.10）
- **arXiv**：[https://arxiv.org/abs/2610.22466](https://arxiv.org/abs/2610.22466)
- **GitHub**：[https://github.com/Wenwen-D/HarnessDeltaAttribution](https://github.com/Wenwen-D/HarnessDeltaAttribution)

### 30. SlopCodeBench: Benchmarking How Coding Agents Degrade Over Long-Horizon Iterative Tasks（UW-Madison, 2026.03）
- **arXiv**：[https://arxiv.org/abs/2603.24755](https://arxiv.org/abs/2603.24755)

### 31. DeployBench: Benchmarking LLM Agents for Research Artifact Deployment（2026.06）
- **arXiv**：[https://arxiv.org/abs/2606.05238](https://arxiv.org/abs/2606.05238)

### 32. Into the Unknown: Benchmarking AI Agents on Open Scientific Research Problems（2026.10）
- **arXiv**：[https://arxiv.org/abs/2610.19159](https://arxiv.org/abs/2610.19159)

### 33. AI Scientists Produce Results Without Reasoning Scientifically（Ríos-García 等, 2026.04）
- **arXiv**：[https://arxiv.org/abs/2604.18805](https://arxiv.org/abs/2604.18805)

### 34. MLE-bench: Evaluating Machine Learning Agents on Machine Learning Engineering（OpenAI, ICLR 2025）
- **arXiv**：[https://arxiv.org/abs/2410.07095](https://arxiv.org/abs/2410.07095)
- **GitHub**：[https://github.com/openai/mle-bench](https://github.com/openai/mle-bench)

### 35. KernelBench: Can LLMs Write Efficient GPU Kernels?（Stanford & Princeton, ICML 2025）
- **arXiv**：[https://arxiv.org/abs/2502.10517](https://arxiv.org/abs/2502.10517)
- **GitHub**：[https://github.com/ScalingIntelligence/KernelBench](https://github.com/ScalingIntelligence/KernelBench)

### 36. 西湖大学 CycleResearcher: Improving Automated Research via Automated Review（ICLR 2025）
- **arXiv**：[https://arxiv.org/abs/2411.00816](https://arxiv.org/abs/2411.00816)
- **GitHub**：[https://github.com/zhu-minjun/Researcher](https://github.com/zhu-minjun/Researcher)
- **项目页**：[https://wengsyx.github.io/Researcher/](https://wengsyx.github.io/Researcher/)

### 37. Beyond Fabrication: Misattributed Numbers in Papers Written by AI Research Agents（2026.10）
- **arXiv**：[https://arxiv.org/abs/2610.38691](https://arxiv.org/abs/2610.38691)

### 38. ARIES: A Corpus of Scientific Paper Edits Made in Response to Peer Reviews（AI2 / MIT, ACL 2024）
- **arXiv**：[https://arxiv.org/abs/2306.12587](https://arxiv.org/abs/2306.12587)
- **GitHub**：[https://github.com/allenai/aries](https://github.com/allenai/aries)
