# Calibre SN69-T · 飞行陀飞轮机芯三维爆炸拆解台

> 41 件程序化生成的高级制表零件 · 8 大功能总成 · 爆炸态依然真实运转的机械联动引擎
> 单文件交付：`index.html`（773 KB，内联全部代码与 Three.js r160，零外部请求，可离线双击打开）

---

## 1. 打开方式

| 方式 | 操作 |
| --- | --- |
| **直接双击**（推荐） | 双击 `index.html`，Chrome / Edge / Safari / Firefox 均可，`file://` 下即可运行 |
| 本地静态服务器 | `npx serve .` 或 `python -m http.server`，访问 `index.html` |

- 无 CDN、无外部字体、无外部贴图：Three.js、OrbitControls、全部几何、全部材质贴图（日内瓦波纹 / 鱼鳞纹 / 拉丝 / 太阳纹 / 底盖铭文）都在运行时由代码生成，**断网可用**。
- 首次打开有一段 3.2 秒的"机芯自组装"镜头：从 90% 拆解态缓缓合拢，镜头推近。
- WebGL 初始化失败时会显示中文错误面板，不会白屏。

---

## 2. 交互速查

| 操作 | 说明 |
| --- | --- |
| 拖拽 | 轨道旋转（带阻尼、限制极角，不会转到表底下方） |
| 滚轮 | **爆炸拆解量** 0 → 100 %（带惯性平滑） |
| `Alt` / `Shift` + 滚轮 | 镜头推拉 |
| 拖拽底部精密标尺 | 精确定位爆炸量，刻度每 10% 一条主刻线 |
| 点击零件 / 点击引线标签 / 点击左侧 BOM 条目 | 相机平滑飞行聚焦 + 其余 40 件半透明退隐（X-Ray）+ 右侧工艺卡片滑出 |
| 悬停零件 | 自发光描边高亮 + 名称浮签 + 对应标签/BOM 行同步点亮 |
| 阶段预设 | ①整表组装 ②半透视拆解 ③全机芯爆炸 ④仅看陀飞轮 ⑤工业蓝图 |
| 运行 / 暂停 | 爆炸态下依然运转；暂停时振幅读数归零 |
| 时间倍率 | 1×（真实走时）/ 10×（演示）/ 0.2×（慢放观察擒纵） |
| 剖面 | X / Y / Z 三轴实时切割滑块，切开后自动双面渲染露出内壁 |
| 标注 / 转台 / 滴答声 | 底部开关；滴答声为 Web Audio 合成，8 次/秒（28 800 A/H 对应的 4 Hz 摆频） |
| 键盘 | `Space` 播放暂停 · `1`–`5` 预设 · `←/→` 微调爆炸量 · `Esc` 退出隔离 · `L`/`W` 见开关 |

---

## 3. 零件清单（41 件 / 8 大总成）

| # | 中文名 | English | 总成 | 材质键 |
| --- | --- | --- | --- | --- |
| 01 | 蓝宝石拱形表镜 | Arched Sapphire Crystal | 外观与表镜 | sapphire |
| 02 | 抛光金属表圈 | Polished Bezel | 外观与表镜 | polishedTi |
| 03 | 内影刻度圈 | Rehaut / Inner Flange | 外观与表镜 | dark + goldBright |
| 04 | 表壳中框 · 表耳 | Case Middle & Lugs | 外观与表镜 | brushedTi |
| 05 | 旋入式底盖环（含铭文） | Screw-down Caseback | 外观与表镜 | brushedTi + engrave |
| 06 | 蓝宝石表背 | Sapphire Caseback | 外观与表镜 | sapphire |
| 07 | 镂空视窗表盘 | Skeleton Dial | 指针与表盘 | dial |
| 08 | 立体时标组（11 枚） | Applied Hour Indices | 指针与表盘 | goldBright + lume |
| 09 | 剑形时针 | Dauphine Hour Hand | 指针与表盘 | goldBright + lume |
| 10 | 柳叶分针 | Leaf Minute Hand | 指针与表盘 | goldBright + lume |
| 11 | 中心轴帽 | Center Cap / Cannon Pinion | 指针与表盘 | goldBright + blued |
| 12 | 机芯主夹板（含 14 石 / 3 螺钉） | Mainplate | 夹板与框架 | plate(鱼鳞纹) |
| 13 | 发条盒夹板 | Barrel Bridge | 夹板与框架 | bridge(日内瓦波纹) |
| 14 | 轮系夹板 | Train Bridge | 夹板与框架 | bridge |
| 15 | 烤蓝钢螺丝组（6 枚） | Blued Steel Screws | 夹板与框架 | blued |
| 16 | 合成红宝石轴承（夹板侧） | Synthetic Ruby Jewels | 夹板与框架 | gold + ruby |
| 17 | 镂空发条盒鼓（84 齿） | Skeleton Barrel Drum | 动力储存 | steel |
| 18 | 盘绕式主发条 | Mainspring | 动力储存 | spring |
| 19 | 镂空发条盒盖 | Skeleton Barrel Cover | 动力储存 | steel |
| 20 | 棘轮（大钢轮，36 齿） | Ratchet Wheel | 动力储存 | steel |
| 21 | 防逆止爪 | Click | 动力储存 | steel |
| 22 | 止爪簧 | Click Spring | 动力储存 | blued |
| 23 | 中心轮（头轮，64 齿） | Center Wheel | 走时轮系 | gold |
| 24 | 过轮（三轮，48 齿） | Third Wheel | 走时轮系 | gold |
| 25 | 秒轮（四轮，60 齿） | Fourth Wheel | 走时轮系 | gold |
| 26 | 陀飞轮下框架 | Lower Carriage Frame | 陀飞轮框架 | steel |
| 27 | 陀飞轮上桥板（三臂 + 宝石） | Upper Carriage Bridge | 陀飞轮框架 | steel + ruby |
| 28 | 固定四轮齿圈（78 内齿） | Fixed Fourth Wheel Ring | 陀飞轮框架 | steel |
| 29 | 陀飞轮轴心（12 齿） | Carriage Arbor | 陀飞轮框架 | chamfer + gold |
| 30 | 擒纵轮（15 枚钩形齿） | Escape Wheel | 擒纵调速 | steel |
| 31 | 擒纵叉（两枚红宝石瓦） | Pallet Fork | 擒纵调速 | steel + ruby |
| 32 | 擒纵叉夹板 | Pallet Bridge | 擒纵调速 | steel + gold |
| 33 | 摆轮（四臂 + 冲击宝石） | Balance Wheel | 擒纵调速 | gold |
| 34 | 摆轮配重螺钉（4 枚） | Balance Timing Screws | 擒纵调速 | goldBright |
| 35 | 游丝（11.5 圈阿基米德螺旋） | Hairspring | 擒纵调速 | hairspring |
| 36 | 游丝桩 | Hairspring Stud | 擒纵调速 | chamfer |
| 37 | 坑纹表冠（30 道） | Fluted Crown | 上链拨针 | brushedTi |
| 38 | 把杆 | Winding Stem | 上链拨针 | chamfer |
| 39 | 离合轮 | Sliding Pinion | 上链拨针 | steel |
| 40 | 上链小钢轮 | Winding Pinion | 上链拨针 | steel |
| 41 | 拨针杆 | Setting Lever | 上链拨针 | steel |

> 全部零件均为运行时程序化几何：渐开线近似齿冠（`gearOutline`）、钩形擒纵齿（`club`）、棘轮锯齿轮（`saw`）、凸包求出的"骨形"夹板（`hullOfCircles`）、阿基米德螺旋矩形截面扫掠（`sweepRibbon`）、车削回转体（`lathe`）。没有任何一个零件是立方体占位。

---

## 4. 传动逻辑与速比（引擎实际输出，已实测）

| 部件 | 齿数 / 参数 | 实测转速 | 方向 | 啮合关系 |
| --- | --- | --- | --- | --- |
| 发条盒 | 84 齿 · Ø9.6 mm | 360°/27 000 s（0.0133°/s） | 顺时针 | 齿圈驱动中心轮轴齿（10 齿，节圆相切 0.54） |
| 中心轮 | 64 齿 | 360°/3 600 s | 逆时针 | 与过轮 10 齿轴齿啮合（0.444） |
| 过轮（三轮） | 48 齿 | 360°/450 s（8 圈/小时） | 顺时针（与中心轮反向） | 与固定四轮齿圈 78 齿啮合（0.762） |
| 秒轮（四轮） | 60 齿 | 360°/60 s | 逆时针 | 与陀飞轮框架同步 |
| 陀飞轮框架 | 三臂笼体 | **360°/60 s**（实测 t=60 s → −360.000°） | 逆时针 | 绕 6 点位轴线匀速自转 |
| 擒纵轮 | 15 枚钩形齿 | **每拍 −24°**，8 拍/秒 → 1 圈/1.875 s | 步进（每拍前 14% 完成换齿） | 与擒纵叉瓦交替锁止 |
| 擒纵叉 | ±8.88°（0.155 rad） | 每拍翻转一次 | 交替 | 与摆轮冲击宝石联动 |
| 摆轮 | 4 Hz / ±268° | 28 800 A/H | 往复 | 与游丝、擒纵叉、擒纵轮同相 |
| 游丝 | 11.5 圈 | 随摆轮转 0.30×，径向缩放 0.964 ↔ 1.036 | 呼吸 | 外端固定于框架游丝桩 |
| 时针 / 分针 | — | 360°/43 200 s · 360°/3 600 s | 顺时针 | 速比实测 **12.5 : 1**（含相位差，几何速比 12:1） |

**关键点：所有传动在 100% 爆炸态下照常运行**——因为动画驱动的是"零件组"的局部旋转，与"零件组"的位置偏移解耦。陀飞轮内部的擒纵轮/擒纵叉/摆轮/游丝都是旋转框架的子节点，因此既随框架公转，又各自振荡/步进。

---

## 5. 爆炸分层（t = 1 实测包围盒，自顶向下）

```
2.06 → 1.91  蓝宝石表镜            1.17 → 1.13  镂空表盘
1.85 → 1.73  表圈                  0.96 → 0.73  陀飞轮上桥板
1.62 → 1.48  内影刻度圈            0.90 → 0.88  游丝
1.41 → 1.36  中心轴帽              0.75 → 0.32  陀飞轮轴心
1.33 → 1.31  分针                  0.63 → 0.59  配重螺钉
1.27 → 1.25  时针                  0.61 → 0.57  摆轮
1.26 → 1.23  立体时标              0.58 → 0.55  擒纵叉夹板
                                   0.53 → 0.48  陀飞轮下框架
                                   0.52 → 0.49  擒纵叉
                                   0.50 → −0.38 表壳中框（基准不动）
                                   0.49 → 0.35  擒纵轮
                                   0.46 → 0.43  秒轮
                                   0.45 → 0.42  固定四轮齿圈
                                   0.42 → 0.38  棘轮
                                   0.40 → 0.34  烤蓝螺丝 / 红宝石
                                   0.38 → 0.34  轮系夹板
                                   0.33 → 0.29  发条盒夹板
                                   0.29 → −0.17 表冠（沿 +X 径向拉出）
                                   0.21 → −0.13 发条盒
                                   0.19 → 0.17  发条盒盖
                                   0.15 → 0.09  过轮
                                   0.12 → 0.06  中心轮
                                   0.11 → −0.01 主发条
                                   0.10 → 0.02  把杆 / 拨针件
                                   0.07 → −0.13 发条盒鼓
                                  −0.27 → −0.37 主夹板
                                  −0.61 → −0.72 底盖环
                                  −0.76 → −0.79 蓝宝石表背
```

每件零件有独立的 `stage`（0–1 起爆点）与 0.30 的过渡窗，用 `easeInOutCubic` 平滑；因此**不是整体线性平移**，而是按装配顺序（先掀表镜 → 表圈 → 表盘 → 指针 → 夹板 → 轮系 → 主夹板 → 底盖）依次错峰炸开，形成"分层剥离"的节奏感。表冠/把杆/离合轮等上链件沿 **+X 径向**外移。

---

## 6. 技术实现

- **Three.js r160**（本地内联，非 CDN），`WebGLRenderer` + `ACESFilmicToneMapping` + `PMREM` 自制工作室环境：顶部柔光箱、暖色主光条、冷色轮廓条、背光条、地面反弹、暖色补光共 6 块 HDR 发光面，金属反射带长条高光。
- **PBR 材质**：拉丝钛（粗糙度贴图 + 凹凸）、镜面钛、德国银鱼鳞纹（程序化 3400 个同心圆斑）、日内瓦波纹（45° 波纹 + 微颗粒）、镀金铍铜、烤蓝钢、18K 香槟金、合成红宝石（清漆 + IOR 1.76）、蓝宝石（透射 + IOR 1.77 + AR 清漆）。
- **几何内核**（`src/geometry.js`）：齿冠生成器（渐开线近似 / 钩形 / 锯齿三种齿型，齿顶倒角）、`extrudeFlat`（不镜像的挤出，保证法线朝外）、`hullOfCircles`（凸包夹板）、`sweepRibbon`（解析法线的矩形截面扫掠，用于游丝与主发条）、`lathe`、`screwGroup`、`jewelGroup`、`mergeStatic`（按材质合并静态网格，把 draw call 从 449 降到 191）。
- **引线标注**：3D 锚点每帧投影，按屏幕左右分列，贪心避让（含下溢上推 + 等比压缩），SVG 折线 + 端点圆点，标签列固定在侧栏与镜头之间的安全区，**实测 41 条零重叠、零越界**。
- **剖面**：`Plane` 三枚 + `localClippingEnabled`，滑块驱动平面常数；开启时材质切 `DoubleSide` 露出内壁，关闭后恢复原 side。
- **X-Ray 隔离**：按零件克隆材质，隔离时其余件 opacity → 0.055 且关闭 depthWrite，退出时逐字段还原（含蓝宝石原有的 transparent/depthWrite 状态）。
- **性能**：191 draw call / 415 852 三角形；`requestAnimationFrame` 单循环、无 shadow map、几何一次性构建。

---

## 7. 自检记录（真实命令 + 实测输出）

全部在 **Chromium 1248（Playwright，headless，SwiftShader 软件光栅）** 下以 `file://` 打开真实 `index.html` 运行。

### 7.1 端到端冒烟 `node tests/selftest.mjs`

```
loaderGone true · errVisible false · canvas 1440×900
overflow {scrollW 1440, clientW 1440, scrollH 900, clientH 900}   ← 无横向/纵向溢出
parts 41 · calloutCount 41 · calloutOverlap 0
errors [] · warnings []
```

离线自证（拦截全部非 file: 请求）：`externalRequests: []` —— 页面在断网状态下不发出任何外部请求。

初始化耗时拆分（软件光栅下，`window.__PERF`）：环境 PMREM 43 ms · 程序化贴图与材质 434 ms · 41 件几何构建 136 ms · 整页 JS 初始化 ≈ 0.9–1.2 s。真实 GPU 上 PMREM 与首帧会快一个量级。

### 7.2 交互断言 `node tests/ui.mjs` — **25 / 25 通过**

```
PASS no horizontal/vertical overflow
PASS 41 BOM parts in tree
PASS wheel drives explosion            0.300
PASS ruler drag sets explosion         0.750
PASS callouts visible                  n=41
PASS callouts do not overlap           0
PASS callouts inside safe area         41/41
PASS leader paths drawn                41
PASS Y section clips geometry          308210 → 216183 像素
PASS X section adds another cut        216183 → 120045 像素
PASS clip reset restores               308210
PASS part click opens spec card        蓝宝石拱形表镜
PASS part click isolates (x-ray)       iso=1, ghosted=40
PASS camera flies to part              flying=true, camMoved=true
PASS spec next walks BOM               抛光金属表圈
PASS spec close clears isolation       open=false, ghost=0
PASS blueprint toggles wireframe
PASS wireframe restores solid
PASS pause + rate                      paused=false, rate=10
PASS sound toggle engages
PASS assembly eye hides / restores
PASS keyboard L toggles callouts       st=false, on=false
PASS keyboard W toggles blueprint      bpKey=true, bpOff=false
PASS keyboard preset shortcut          exploded
PASS spec card fully on screen         inView=true, w=304
errors: none
```

### 7.3 视口适配 `node tests/responsive.mjs` — **6 / 6 通过**

```
1920×1080 ok  callouts=41 overlaps=0 tree=shown
1440×900  ok  callouts=41 overlaps=0 tree=shown
1366×768  ok  callouts=41 overlaps=0 tree=shown
1280×800  ok  callouts=41 overlaps=0 tree=shown
1180×820  ok  callouts=41 overlaps=0 tree=shown
1024×768  ok  callouts=41 overlaps=0 tree=hidden（窄屏自动收起 BOM 抽屉）
all viewports ok
```
每档均校验：无页面溢出、顶栏满宽、底栏在视口内且不与顶栏重叠、底栏无内部滚动、预设按钮不出界、面板不出视口、标注不压底栏、零控制台报错。

### 7.4 机械联动 `node tests/kinematics.mjs`（直接采样 `rotation.y`）

```
t=0.0625s  摆轮 +268.000°   擒纵轮 −24°   擒纵叉 +8.881°
t=0.1875s  摆轮 −268.000°   擒纵轮 −48°   擒纵叉 −8.881°
t=1s       擒纵轮 −192°（= 8 拍 × 24°）  陀飞轮 −6.000°
t=60s      陀飞轮 −360.000°（严格 60 秒一圈）
escapeSteps [-24, -24]   handRatio 12.5   游丝缩放 0.964 ↔ 1.036
中心轮 −0.100°/s（360°/h）· 过轮 +0.800°/s（反向）· 秒轮 −6.000°/s · 发条盒 +0.0133°/s
errors []
```

### 7.5 像素级构图探针 `node tests/probe.mjs`

以"纯色覆盖材质渲染剪影"与"正常渲染"两次读帧求掩膜，排除背景干扰：

```
render {draws:191, tris:415852, parts:41}
assembled  t=0    剪影面积 21.51%  包围盒 x .198–.748  y .225–.775  曝光 p10 26 / p50 53 / p90 157  过曝 0.6%
exploded   t=1    剪影面积 23.67%  包围盒 x .252–.746  y .163–.834（位于顶栏与底栏之间）过曝 0.3%
tourbillon t=.95  剪影面积 18.82%  包围盒 x .287–.712  y .218–.850  过曝 6.1%（抛光钢高光）
```

### 7.6 配色分布 `node tests/color.mjs`

```
暖金像素 4.54% · 亮金 2.44% · 冷调 6.58% · 红宝石 0.09%（宝石尺寸仅 0.1 mm 级）
画面中心亮度 82 · 外圈 54  → 深色表盘 + 高光金属边缘的对比成立
```

### 7.7 交付截图

`shots/` 下 8 张 1440×900 实拍：`01-assembled` `02-half-xray` `03-exploded` `04-tourbillon` `05-blueprint` `06-section` `07-focus-part` `08-exploded-labels`（由 `node tests/capture.mjs` 确定性生成）。

---

## 8. 文件结构

```
task04-tourbillon-exploded-view/
├── index.html              ← 交付入口（自包含，773 KB，双击即用）
├── DELIVERY.md
├── build.mjs               ← esbuild 打包 + 内联 CSS/JS → index.html
├── src/
│   ├── main.js             ← 场景、相机飞行、爆炸、隔离、剖面、拾取、UI 接线
│   ├── parts.js            ← 41 件零件的定义与构建（含全部文案）
│   ├── geometry.js         ← 齿冠/扫掠/回转体/凸包/合并内核
│   ├── materials.js        ← PBR 材质库 + 程序化工艺贴图
│   ├── engine.js           ← 机械联动引擎 + Web Audio 滴答声
│   ├── labels.js           ← 引线标注投影与避让
│   ├── styles.css          ← 暗房美学样式
│   └── index.template.html ← 页面骨架
├── vendor/                 ← three.module.js / OrbitControls.js（本地内联）
├── tests/                  ← selftest / ui / responsive / kinematics / layers / probe / color / capture
└── shots/                  ← 8 张 1440×900 实拍截图
```

修改源码后重建：`npm i -D esbuild && node build.mjs`（或 `ESBUILD_MODULE=<esbuild 路径> node build.mjs`）。

---

## 9. 已知取舍与限制（如实说明）

1. **帧率未经真实 GPU 验证**：本机只有 SwiftShader 软件光栅，实测约 1 fps，不能代表真实设备。可量化的是场景开销：**191 draw call / 415 852 三角形 / 无 shadow map / 无后期处理链**，属桌面 GPU 60 fps 的常规预算内，但没有实机帧率数据。初始化拆分见 7.1。
2. **视觉核验方式**：本会话无法直接查看图片，因此构图与曝光是通过像素探针（剪影包围盒、亮度分位、过曝比例、色相分布、逐件包围盒）与几何断言来验证的，`shots/` 中的截图供人工复核。可能仍存在只有肉眼能发现的美术细节问题（如某处高光过强）。
3. **齿形为视觉级近似**：齿冠用解析角宽曲线逼近渐开线，齿数/节圆/啮合中心距是真实计算并对齐的（中心轮–过轮 0.444、过轮–固定四轮圈 0.762），但未做法向齿隙与齿顶修形。
4. **上链机构与发条系在空间上解耦**：小钢轮/离合轮位于机芯 3 点位，棘轮位于 12 点位发条盒上方，二者不共面（真实机芯通过跨轮连接），此处按"独立可检视总成"处理。
5. **摆轮/擒纵轮在 1× 下呈运动模糊状**：28 800 A/H 即 8 拍/秒，真实手表肉眼同样无法分辨单拍；用 0.2× 可看清步进与翻转。
6. 未使用任何后处理（Bloom/SSAO），景深与辉光由 CSS 渐变、暗角与颗粒叠加模拟，以换取稳定帧率。
