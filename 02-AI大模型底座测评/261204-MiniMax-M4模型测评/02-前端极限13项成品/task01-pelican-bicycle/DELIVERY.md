# 鹈鹕骑行 · 机械联动矢量舞台 — 交付说明

任务一（`tasks/task-01-pelican-bicycle.md`）的交付物。全部文件位于本目录 `task01-pelican-bicycle/`，未触碰根目录与其他任务目录。

## 启动

双击 `index.html` 即可（`file://` 直接可用）。零构建、零外部依赖、零网络请求：原生 HTML + CSS + SVG + Vanilla JS + Web Audio。

**单文件版**：想只发一个文件给别人时，用 `pelican-bicycle.html`（约 208 KB）。它把 `index.html`、样式表和 11 个脚本原样内联，结构与多文件版完全相同，拿到这一个文件双击就能打开，效果一致。它是构建产物：改完 `assets/` 下的源码后运行 `node tools/build-single.mjs` 重新生成，不要直接改它。

| 路径 | 内容 |
| :--- | :--- |
| `index.html` | 入口页面 |
| `pelican-bicycle.html` | 单文件版（由 `tools/build-single.mjs` 生成） |
| `assets/css/stage.css` | 展签与仪表台样式（明/暗两套变量随主题过渡） |
| `assets/js/util.js` | 数学、颜色、2D 矩阵、解析 IK、SVG 构建工具 |
| `assets/js/theme.js` | 四套昼夜主题色板与逐帧插值 |
| `assets/js/scene.js` | 海岸公路多层视差场景 |
| `assets/js/bike.js` | 自行车建模与传动系统 |
| `assets/js/pelican.js` | 鹈鹕建模与骨骼解算 |
| `assets/js/blueprint.js` | 机械蓝图 / 骨骼透视叠加层 |
| `assets/js/audio.js` | Web Audio 合成（车铃、微鸣、棘轮、链条、风、浪、胎噪） |
| `assets/js/export.js` | 导出独立 SVG |
| `assets/js/ui.js` | 控制台、快捷键、URL 参数 |
| `assets/js/selftest.js` | 页面内自检（`index.html#selftest`） |
| `assets/js/main.js` | 骑行物理、主循环、镜头、装配 |
| `tools/shot.mjs` + `tools/steps-*.json` | 零依赖无头 Chrome 自检驱动（Node ≥ 22） |
| `tools/build-single.mjs` | 生成单文件版 `pelican-bicycle.html` |
| `selfcheck/` | 自检报告、控制台日志、导出样例 |
| `screenshots/` | 最终截图集 |

## 交互指引

- **踏频** 0–120 RPM；**滑行** 一键停踩（曲柄停在水平位，飞轮棘轮咔嗒作响）。
- **坡度** −10% ～ +12%：地面整体倾斜，海平线保持水平，棕榈与栅栏桩保持竖直；上坡前倾、掉踏频、喘气出汗；下坡后仰。
- **海风** 0–12 m/s：羽毛、围巾、树冠、海浪白浪、云层漂移随之变化，并计入风阻。
- **时段** 清晨 / 正午 / 日落 / 月夜，1.6 秒渐变；夜间自动点亮车灯锥形光束与灯塔。
- **镜头** 全景 / 传动特写 / 头部特写，1.5 秒缓动运镜。
- **蓝图** 叠加 IK 三角形、曲柄圆、链条节圆、角速度与车速矢量、坡度角。
- **响铃** 点击画面里的车铃或按空格：铃响、鹈鹕仰头张嘴微鸣、海鸥惊飞。
- **导出 SVG** 导出当前镜头画面（不含控制台）；按住 Shift 点击导出 16:9 全景。
- 快捷键：`空格` 响铃 · `B` 蓝图 · `1/2/3` 镜头 · `C` 昼夜 · `M` 声音 · `H` 收起 · `S` 滑行 · `↑↓` 踏频 ±5 · `←→` 坡度 ±1%。
- URL 参数：`index.html#theme=night&cam=drive&blueprint=1&cadence=90&slope=6&wind=5&coast=1&collapsed=1&mute=1`。
- 声音默认开启，浏览器要求首次点击或按键后才发声；「声音」按钮可随时静音。

## 运动学与物理设计

**坐标系**：bike space 原点在中轴（BB），x 向前，y 向下，1 m = 340 px。

**自行车**：轮半径 0.345 m，轴距 1.023 m，曲柄 165 mm；车架为菱形钢管（上管 / 下管 / 立管 / 头管 / 后上叉 / 后下叉 / 弯叉），32 根三交叉辐条，带胎纹与黄边轮胎，挡泥板，皮革车座与弹簧，弯把、车铃、车头灯。

**传动**（严格按齿数比）：

- 大牙盘 46T，飞轮 18T，传动比 2.556；链条节距 12.7 mm，共 100 节。
- 链轮节圆半径按"弧节距"定义 r = p·N/2π，使"每过一节、链轮转一齿"精确成立。
- 链条中心距由"链长恰为 100 节"反解，得 428.05 mm；齿谷相位由链条几何推出，滚子始终落在齿谷里。
- 飞轮接合时 v = ω曲柄 × (46/18) × R，曲柄转角 = 车轮转角 / 2.556；下坡超速或滑行时飞轮脱开，棘轮按相对转角发声。

**鹈鹕骨骼**：

- 双腿：髋 → 膝 → 踝两段骨骼解析 IK（大腿 335 mm、小腿 365 mm）。踏面始终保持水平（踏板俯仰角恒为 0），踝关节由踏板位置反推，所以脚掌在 0°–360° 全周都贴在踏板上。右腿在车架前，左腿在车架后。
- 翅膀：肩 → 肘 → 腕两段骨骼 IK，腕固定在握把上；躯干前倾后仰时肘角自动变化。
- 颈部：三次贝塞尔中心线 + 渐变半宽生成带状轮廓；头部、下喙、喉囊随姿态变化，喉囊内有随颠簸若隐若现的小鱼。
- 躯干绕髋关节倾斜，坐在车座弹簧上做二次运动；路面有微小起伏与每 6 m 一道伸缩缝（与路面图层对齐），驱动车身俯仰与弹跳。

**骑行物理**（真实量纲）：阻力 F = ½ρ·CdA·(v+风)² + Crr·m·g·cosθ + m·g·sinθ，m = 31 kg，CdA = 0.42 m²，Crr = 0.006。踏频滑块是目标踏频，功率是维持它所需的功率，上限 270 W（轮上），所以陡坡会掉踏频。仪表功率 = 轮上功率 / 传动效率 0.96，最大约 281 W。

## 自检结果

以下均在本机用 `tools/shot.mjs`（无头 Chrome，CDP）实际运行，日志在 `selfcheck/`。

- **页面内自检 27 / 27 通过**（`selfcheck/selftest-report.txt`）：
  - IK 骨长误差 4.3e-14 px；脚掌贴合踏板偏差 1.6e-14 px；左右踏板俯仰角恒为 0；膝角 57.3°–144.5°。
  - 链条闭合 100.000000 节；滚子与齿谷错位 0.0000 px。
  - 传动比、纯滚动、稳态功率平衡（188.4 W = 188.4 W）精确成立。
  - 80 RPM 下：平路 26.6 / 上坡 12% 18.9 / 下坡 10% 30.1 km/h；前倾 12.9°，后仰 9.1°。
  - 滑行时曲柄停转并停在水平位。
- **控制台零报错**：最终截图集、导出 SVG、自检、交互测试、控件测试、音频测试、各视口检查，结束时均为 `OK: no console errors / exceptions`（日志见 `selfcheck/console-*.txt`）。
- **真实鼠标 / 键盘交互**（`selfcheck/console-interaction.txt`、`console-controls.txt`）：
  - 点击车铃热区、空格键、主题 / 镜头 / 滑行 / 蓝图 / 声音 / 收起各按钮、`B` `H` `C` 键，全部命中；主题渐变与镜头缓动正常完成。
  - 点击踏频滑杆 25% 处 → 28 RPM；拖拽坡度滑杆 → +8.0%；拖拽海风滑杆 → 9.0 m/s；点按两端 → 0 / 120 RPM 与 −10% / +12%。
- **音频输出电平**（`selfcheck/console-audio.txt`，在主增益节点接分析器实测，满幅为 1）：巡航环境声峰值 0.036，车铃 0.252，微鸣 0.054，棘轮咔嗒 0.099，12 m/s 强风 0.112；启动后电平从 0 平滑爬升，无爆音、无削波。
- **视口**：1440×900、1280×720、1920×1080、1366×768、1024×768、2560×1080、820×1180 均无横向溢出、无文字裁切。
- **导出**：SVG 可解析，659 个节点，无点击热区，蓝图关闭时不带叠加层；`selfcheck/export-panorama.svg` 独立打开正常（`screenshots/14-exported-svg.png`）。
- **性能**：脚本 + DOM 更新 2.2–2.7 ms / 帧；无头软件渲染下 1440×900 帧率 5 次采样中位数 44.8 fps（关闭控制台毛玻璃后 48.4 fps）。
- **单文件版 `pelican-bicycle.html`**（`selfcheck/console-*-standalone.txt`、`console-standalone.txt`、`console-isolated.txt`）：
  - 页面内自检 27 / 27（`selfcheck/selftest-report-standalone.txt`），真实交互与真实鼠标控件全部命中，零控制台报错。
  - 页面内外部脚本 0 个、外部样式 0 个；舞台 715 个节点，与多文件版一致。
  - 单独拷到空目录后照常运行（`selfcheck/standalone-isolated.png`），导出 SVG 正常。

复跑：

```powershell
node tools/shot.mjs --url "index.html#selftest" --steps tools/steps-selftest.json --w 1440 --h 900
node tools/shot.mjs --url index.html --steps tools/steps-interaction.json --w 1440 --h 900
node tools/shot.mjs --url index.html --steps tools/steps-controls-audio.json --w 1440 --h 900
node tools/shot.mjs --url index.html --steps tools/steps-audio.json --w 1440 --h 900
node tools/shot.mjs --url index.html --steps tools/steps-perf.json --w 1440 --h 900

# 改了 assets/ 之后重新生成单文件版并验证
node tools/build-single.mjs
node tools/shot.mjs --url "pelican-bicycle.html#selftest" --steps tools/steps-selftest-standalone.json --w 1440 --h 900
```

## 未验证与已知限制

- **帧率只在无头 Chrome 的软件渲染下测过**（中位数 44.8 fps，5 次采样 42.9–48.6）。没有在带 GPU 的桌面浏览器上实测，所以"60 fps"未经验证；可确认的只有每帧脚本开销约 2.3–2.7 ms。
- **声音没有人耳试听**。已实测输出电平（见上）并修掉了一处启动爆音，但音色与音量平衡是否悦耳未经验证。
- **只在 Chromium 内核下测试过**，Firefox 与 Safari 未测。
- **"天气"没有独立开关**：按任务书给的四个示例做了四套时段光影，天气变化由海风滑杆（海浪、白浪、云层漂移）和各时段自带的大气雾度体现，没有雨雪。
- 导出的蓝图底色用 `mix-blend-mode: multiply`，浏览器里正常，部分矢量软件可能忽略。
- 坡度用"整块地面倾斜"表现，不是连续变化的地形剖面。
- 远侧翅膀做了简化（大部分被躯干遮挡）。
