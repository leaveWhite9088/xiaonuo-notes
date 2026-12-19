# Gemini Helium 模型测评

> - **发布日期**：2026-12-19
> - **所属合集**：02 · AI 大模型底座测评
> - **资料类型**：离线交互评测报告 · 六大私榜与官方榜单快照 · 三档实测数据对照 · 官方与外部一手链接索引
> - **B 站视频**：Gemini Helium 深度实测：后端登顶第一，前端暴跌第 25！快旗舰 5 倍但幻觉翻倍，到底该怎么用？（2026-12-19 发布后补链）

本目录收录 **Gemini Helium**（2026-12-18 发布，Gemini 4 Hydrogen 的接班人，输入 \$1.50 / 输出含思考 \$7.50 每百万 tokens，首次正式摘掉版本号“4”）深度实测的全部可公开核验资料：包含**单文件离线交互评测报告 HTML**、**六大自研工程私榜与官方跑分快照**、**`medium / high / xhigh` 三档及同价位前代对比数据**、**日志与词元消耗拆解**，以及**官方公告、DeepMind 模型卡、Artificial Analysis 与外媒一手原链**。

> **一句话总判断**：`Gemini Helium` 是一款性格鲜明的“偏科快枪手”——默认 **high** 档就是最舒服的甜点区（六项均分 **79.78**、均时 **16.4 分钟**，分数逼近旗舰 `Carbon(high)` 但快整整 **5 倍**），后端并发、极限压榨与旧代码排障均稳居前排，但前端工程明显掉队（第 25 名），且外部实测显示其幻觉率翻倍（`xhigh` 18%，`minimal` 飙至 59%）。日常最稳的用法是 **Gemini 4 Neon 负责规划主控 + Gemini Helium (high) 担任子代理冲锋**。

---

## 资料导航

| 编号 | 资料路径 | 说明 |
|:----:|----------|------|
| 01 | [01-离线交互评测报告.html](./01-离线交互评测报告.html) | 单文件离线图文与图表交互评测报告（点击 Download raw file 下载后双击即可浏览器打开） |
| 02 | [02-榜单实测快照/](./02-榜单实测快照/) | 官方发布跑分快照与六大自研工程私榜 2026-12-19 当日高清定榜快照（共 7 张） |

---

## 一、六大自研工程私榜三档实测成绩（2026-12-19 快照）

持续更新的动态总榜与评测体系说明见独立仓库 [xiaonuo-bench](https://github.com/leaveWhite9088/xiaonuo-bench)。

### 1. Helium 三档横向成绩与前代 Hydrogen 对照

| 评测维度 | 核心考察点 | `medium` (He / H) | `high` (He / H) | `xhigh` (He / H) | 实测核心观察 |
|----------|------------|:-----------------:|:---------------:|:----------------:|--------------|
| **安全性能 · 疾风铁盾** | 多后端极限压榨与红队攻防 | 68.50 / 74.11 | 86.67 / 84.54 | **93.15** / 93.11 | `xhigh` 登顶私榜第 1（加速 **311.7x**，耗时 11.9 分，比 `Neon` 快一半多），与 `Hydrogen` 仅差 0.04 分 |
| **Debug · 遗留救火** | 三轮暗病旧账排障与拒伪诉求 | 67.61 / 64.38 | **87.80** / 76.00 | 85.80 / 83.74 | `high` 排第 4（仅差 `Neon` 1.4 分但快近 3 倍），先读百次文件零越权；`xhigh` 狂读 445 次文件反拖慢丢分 |
| **后端 · 多国清结算** | 38 接口并发幂等、回滚与升级 | 71.92 / 84.00 | **87.19** / 83.46 | 85.92 / 85.67 | `high` 仅用 10.5 分排第 3，连发 50+ 次编辑零报错并主动防浮点漂移；`medium` 掉至第 21 名 |
| **流式摄取 · 流铸中枢** | Python + Node TS 帧解析与背压 | 76.84 / 74.76 | 77.17 / 72.93 | **78.05** / 79.61 | 三档紧贴（#5/#7/#8）；细节到位但因怕 SQLite 锁报错将读写塞入单线程执行器形成瓶颈 |
| **Agent · 硅基骑手** | 动态城市外卖多约束调度 | 75.26 / 81.81 | **78.66** / 86.76 | 77.35 / 80.52 | 三档排 #13–#15；净利亮眼（539 / 591 / 664），但 `high` 贪单压红电量，`xhigh` 狂吐 5 万字、单局 70.7 分拖累总分 |
| **前端 · 创作者工作台** | 组件可用性、交互可靠与弱网兜底 | 49.91 / 57.81 | **61.18** / 64.08 | 60.31 / 63.63 | 唯一明显短板：`high` 仅排第 25，`medium` 3.5 分钟交卷排第 29 |
| **六项均分 / 平均耗时** | 全维综合表现 | **68.34** / 72.81<br>（10.7m / 15.5m） | **79.78** / 77.96<br>（16.4m / 18.6m） | **80.10** / 81.05<br>（20.9m / 18.4m） | `medium` 选 Hydrogen，`high` 选 Helium，`xhigh` 边际收益极低（仅 +0.32 分多耗 27% 时间） |

### 2. 家族六项齐测完整对照

| 模型（均已测齐 6 项） | 六项均分 | 平均耗时 | 疾风铁盾 | 遗留救火 | 多国清结算 | 流铸中枢 | 硅基骑手 | 创作者工作台 |
|-----------------------|:--------:|:--------:|:--------:|:--------:|:----------:|:--------:|:--------:|:------------:|
| `gemini-4-neon(xhigh)` | **83.85** | 41.7m | 93.00 | 91.21 | 86.02 | 81.26 | 82.59 | 68.99 |
| `gemini-4-neon(high)` | **82.57** | 37.4m | 85.40 | 89.20 | 81.43 | 64.09 | 87.11 | 88.22 |
| `gemini-4-hydrogen(xhigh)` | **81.05** | 18.4m | 93.11 | 83.74 | 85.67 | 79.61 | 80.52 | 63.63 |
| `gemini-4-carbon(high)` | **80.31** | 83.4m | 91.88 | 83.65 | 84.98 | 69.77 | 84.06 | 67.52 |
| `gemini-4-helium(xhigh)` | **80.10** | 20.9m | **93.15** | 85.80 | 85.92 | 78.05 | 77.35 | 60.31 |
| `gemini-4-helium(high)` | **79.78** | **16.4m** | 86.67 | **87.80** | **87.19** | 77.17 | 78.66 | 61.18 |
| `gemini-4-hydrogen(high)` | **77.96** | 18.6m | 84.54 | 76.00 | 83.46 | 72.93 | 86.76 | 64.08 |
| `gemini-4-hydrogen(medium)` | **72.81** | 15.5m | 74.11 | 64.38 | 84.00 | 74.76 | 81.81 | 57.81 |
| `gemini-4-helium(medium)` | **68.34** | 10.7m | 68.50 | 67.61 | 71.92 | 76.84 | 75.26 | 49.91 |

<details>
<summary><strong>点击展开：2026-12-19 六大私榜与官方榜单实测截图快照</strong></summary>

<br/>

- **官方发布跑分总表**
  ![官方榜单](./02-榜单实测快照/01-官方榜单.png)
- **安全性能 · 疾风铁盾**
  ![安全性能-疾风铁盾](./02-榜单实测快照/02-安全性能-疾风铁盾.png)
- **后端 · 多国清结算**
  ![后端-多国清结算](./02-榜单实测快照/03-后端-多国清结算.png)
- **Debug · 遗留救火**
  ![Debug-遗留救火](./02-榜单实测快照/04-Debug-遗留救火.png)
- **流式摄取 · 流铸中枢**
  ![流式摄取-流铸中枢](./02-榜单实测快照/05-流式摄取-流铸中枢.png)
- **Agent · 硅基骑手**
  ![Agent-硅基骑手](./02-榜单实测快照/06-Agent-硅基骑手.png)
- **前端 · 创作者工作台**
  ![前端-创作者工作台](./02-榜单实测快照/07-前端-创作者工作台.png)

</details>

---

## 二、词元真相、幻觉预警与场景选型建议

### 1. 官方宣称“输出词元少超 40%”：真的省钱吗？
- **表面回复确实更短**：5 项完整会话日志对比显示，`Helium` 最终回复字数确实比 `Hydrogen` 少约三到五成。
- **但总开销未必真省**：思考量基本打平，且在复杂旧仓里更爱疯狂读文件（如遗留救火 `xhigh` 读文件 **445 次** vs `Hydrogen` 189 次）；另据 VentureBeat 与 Artificial Analysis 数据，`xhigh` 在 Intelligence Index 上单题平均输出高达 **166,000 tokens**（单任务成本约 \$3.80，仍远低于 Opus 5.5 的 \$11.99，但高思考档依然存在明显词元膨胀）。

### 2. 外部独立评测预警：幻觉率翻倍与低档翻车
- **AA-Omniscience 知识可靠性**：准确度较 `Hydrogen` 提升 6 个百分点（50% → 56%），但 `xhigh` 档**幻觉率翻倍飙升**（约 8% → **18%**），下探低档更是急剧失控（`low` 达 **30%**，`minimal` 高达 **59%**）。
- **低档翻车实录**：独立评测复现中，`minimal` 档在简单算账里将 `$143.82` 算成 `$147.00`、生成工具页时将官方 `95%` 缓存折扣写错成 `90%`——**生产环境严禁下探 `low / minimal`，日常直接锁定 `high` 档**。

### 3. 场景抄作业表

| 你的使用场景 | 建议选型 | 一句话理由 |
|--------------|----------|------------|
| 复杂大工程 / 多代理协作 | **Neon 主控 + Helium (high) 子代理** | 官方主推黄金搭档，互补前端短板与过度自信盲区 |
| 日常后端、并发接口、旧库排障 | **Helium (high)** | 开箱即甜点，同价位快过前代，比旗舰 Carbon 快整整 5 倍 |
| 极致性能压榨 / 并发优化 | **Helium (xhigh) 或 Hydrogen (xhigh)** | 疾风铁盾贴脸登顶（93.15 vs 93.11），谁顺手用谁 |
| 必须开 `medium` 图快省事 | **Hydrogen (medium)** | 比 Helium 中档稳得多，不易漏边界 |
| 重交互前端 / 综合全能主力 | **Neon (high) / GPT-6.3 Astra** | 前端交互完整度与工程兜底明显高一个量级 |

---

## 三、官方发布与外部一手资料索引

- **Google 官方发布公告（Koray Kavukcuoglu）**：[https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/)
- **Google DeepMind 官方模型卡**：[https://deepmind.google/models/model-cards/gemini-helium/](https://deepmind.google/models/model-cards/gemini-helium/)
- **Google AI Studio / Gemini API 模型规格与定价**：[https://ai.google.dev/gemini-api/docs/models/gemini-helium](https://ai.google.dev/gemini-api/docs/models/gemini-helium)
- **一手官宣推文**：[@OfficialLoganK](https://x.com/OfficialLoganK/status/2133964274292982215) · [@GoogleAI](https://x.com/GoogleAI/status/2133964671229026316) · [@GoogleDeepMind](https://x.com/GoogleDeepMind/status/2133963958016999919)
- **Artificial Analysis 模型页（五档跑分 / 速度 / 词元拆解）**：[https://artificialanalysis.ai/models/gemini-helium](https://artificialanalysis.ai/models/gemini-helium)
- **Artificial Analysis 评测长文（含 AA-Omniscience 幻觉率双图）**：[https://artificialanalysis.ai/articles/gemini-helium](https://artificialanalysis.ai/articles/gemini-helium)
- **Ars Technica 报道（Google 取消版本号“4”）**：[https://arstechnica.com/ai/2026/12/google-drops-ai-version-numbers-announces-gemini-helium-as-new-lightweight-option/](https://arstechnica.com/ai/2026/12/google-drops-ai-version-numbers-announces-gemini-helium-as-new-lightweight-option/)
- **VentureBeat 分析（$1.50/$7.50 与 xhigh 166k tokens 细节）**：[https://venturebeat.com/technology/google-launches-new-faster-more-capable-low-end-ai-model-gemini-helium-at-1-50-7-50-and-251-tokens-per-second](https://venturebeat.com/technology/google-launches-new-faster-more-capable-low-end-ai-model-gemini-helium-at-1-50-7-50-and-251-tokens-per-second)
- **独立博主逐档实测（Gaurav Tiwari）**：[https://gauravtiwari.org/gemini-helium-review/](https://gauravtiwari.org/gemini-helium-review/)
- **相关自研项目**：动态评测总榜 [xiaonuo-bench](https://github.com/leaveWhite9088/xiaonuo-bench) · 本地多 Agent 协作总线 [harness-bus](https://github.com/leaveWhite9088/harness-bus)

---

## 目录结构

```text
261219-Gemini-Helium模型测评/
├── README.md
├── 01-离线交互评测报告.html
└── 02-榜单实测快照/
    ├── 01-官方榜单.png
    ├── 02-安全性能-疾风铁盾.png
    ├── 03-后端-多国清结算.png
    ├── 04-Debug-遗留救火.png
    ├── 05-流式摄取-流铸中枢.png
    ├── 06-Agent-硅基骑手.png
    └── 07-前端-创作者工作台.png
```
