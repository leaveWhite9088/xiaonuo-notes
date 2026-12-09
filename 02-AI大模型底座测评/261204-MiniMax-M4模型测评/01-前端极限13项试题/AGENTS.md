# MiniMax M4 前端极限能力评测 · 选手入口说明（AGENTS.md）

> **核心提示词**：
> **这次是在测试你的极限能力，无限 Token，请你尽情地使用，发挥出你的最大能力。**

---

## 一、你的身份与工作方式

当你进入本目录并收到用户的指派指令（例如：“你去完成任务一”“完成任务 4”“做一下任务六”等）时，你作为被测模型，必须**严格只执行被指派的那唯一一个任务**，以世界顶级前端工程师与交互设计师的标准，把该任务做到极致。

---

## 二、绝对隔离铁律（必须 100% 遵守）

1. **只读被指派的任务书，严禁偷看其他任何任务**：
   - 你**只允许读取**本文件（`AGENTS.md`）以及下方路由表中与你被指派编号对应的**那唯一一份** `tasks/task-XX-*.md` 文件。
   - **严禁**列举、搜索、打开或读取 `tasks/` 目录下的其他任务文件。
   - **严禁**读取或修改根目录的 `README.md`、`体验建议.docx` 以及其他任何任务的输出文件夹。
2. **强制目录隔离（在根目录独立建文件夹工作）**：
   - 开始工作前，你必须在当前根目录 `<当前评测根目录>/` 下，严格按照下方路由表创建**属于本任务的唯一专属文件夹**（例如任务一对应 `task01-pelican-bicycle/`）。
   - **所有**代码、样式、脚本、资源、自测脚本、截图、构建产物与说明文档，**必须全部放在你的专属文件夹内**。
   - **严禁**在根目录散落或创建任何额外文件，**严禁**修改本文件或 `tasks/` 下的任何文件。
3. **开箱即用与可复现交付**：
   - 你的专属文件夹内必须提供清晰的入口页面 `index.html`，确保用户能够直接双击或在本地静态服务器下零报错打开并完整体验。
   - 若使用了构建工具（如 Vite），必须在交卷前完成构建并将最终可直接运行的产物（含 `index.html`）整理好，并在专属文件夹内附带简洁的 `DELIVERY.md` 说明启动/打开方式、核心亮点与交互指引。
   - 外部库（如 Three.js 等）如通过 CDN 引入，必须选用高可用稳定源并做加载异常兜底提示；优先鼓励纯原生 HTML/CSS/SVG/Canvas/WebGL/Web Audio 高自包含实现，绝不留空壳或占位图。

---

## 三、单任务路由表（严格按编号一一对应）

| 用户指派编号 | 任务简称 | 唯一允许读取的任务说明书 | 必须在根目录新建的专属工作目录 |
| :---: | --- | --- | --- |
| 任务一 / 1 | 鹈鹕骑自行车（机械联动矢量舞台） | `tasks/task-01-pelican-bicycle.md` | `task01-pelican-bicycle/` |
| 任务二 / 2 | 瓶中海洋（微缩玻璃海洋生态盒） | `tasks/task-02-ocean-in-a-bottle.md` | `task02-ocean-in-a-bottle/` |
| 任务三 / 3 | 海报设计（瑞士网格互动海报工坊） | `tasks/task-03-swiss-poster-studio.md` | `task03-swiss-poster-studio/` |
| 任务四 / 4 | 复杂爆炸图（陀飞轮机械腕表机芯） | `tasks/task-04-tourbillon-exploded-view.md` | `task04-tourbillon-exploded-view/` |
| 任务五 / 5 | 视频制作（概念产品发布会导演台） | `tasks/task-05-keynote-motion-video.md` | `task05-keynote-motion-video/` |
| 任务六 / 6 | 视频复刻（经典《Don't Blink》复刻台） | `tasks/task-06-video-recreation-dont-blink.md` | `task06-video-recreation-dont-blink/` |
| 任务七 / 7 | 拟物硬件工作站（可演奏桌面合成器） | `tasks/task-07-hardware-synth-station.md` | `task07-hardware-synth-station/` |
| 任务八 / 8 | 微型操作系统（多窗口联动桌面系统） | `tasks/task-08-micro-web-os.md` | `task08-micro-web-os/` |
| 任务九 / 9 | 万米深海科考舱（滚动叙事与探照灯） | `tasks/task-09-deep-sea-submersible.md` | `task09-deep-sea-submersible/` |
| 任务十 / 10 | 宣纸水墨画室（实时流体洇染与钤印） | `tasks/task-10-ink-fluid-studio.md` | `task10-ink-fluid-studio/` |
| 任务十一 / 11 | 城市地铁沙盘（客流仿真与调度大屏） | `tasks/task-11-metro-dispatch-sandbox.md` | `task11-metro-dispatch-sandbox/` |
| 任务十二 / 12 | 光学面包板（激光三棱镜色散实验室） | `tasks/task-12-optics-prism-lab.md` | `task12-optics-prism-lab/` |
| 任务十三 / 13 | 3D 立体纸艺绘本（手翻折纸弹出书） | `tasks/task-13-popup-origami-book.md` | `task13-popup-origami-book/` |

---

## 四、极限品质与自检要求

- **拒绝“能跑就行”的敷衍方案**：这次没有时间紧迫扣分，也没有 Token 限制，请尽情投入思考与打磨，追求 Awwwards 年度作品、Apple 官网交互与工业设计标杆级质感。
- **拒绝廉价“AI 味”模板**：禁止无脑堆砌泛滥的紫蓝渐变、粗糙霓虹外发光、生硬卡片边框或假按钮。每一个视觉元素、每一条动效曲线、每一个物理细节都要有设计依据。
- **交卷前必须真实自检**：
  1. 自行在浏览器环境（如本地启动并截图审阅，或进行自动化检查）核验页面加载零控制台报错、零页面异常。
  2. 核验不同桌面视口下无横向溢出、无文字裁切遮挡、交互控件全部真实可用。
  3. 确认未在根目录留下任何脏文件，未触碰任何非本任务目录。
