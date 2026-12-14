# 烬光防线 Emberlight Bastion

一款像素塔防。敌人、弹道、爆炸和法术特效全部来自 [pixelfx](https://github.com/patch-gg/pixelfx)，
用 Godot 4.7.2 制作，内部分辨率 640×360，整数倍放大。

## 怎么玩

**Windows 版（推荐）**：双击 `build/windows/EmberlightBastion.exe`。
`EmberlightBastion.pck` 必须和 exe 放在同一个文件夹里。

**Web 版**：`build/web/` 不能直接双击打开，需要一个本地服务器。在该文件夹里运行

    python -m http.server 8000

然后用浏览器打开 <http://localhost:8000/>。需要支持 WebGL 2 的浏览器；声音在第一次点击之后才会响。

**Godot 工程**：用 Godot 4.7.2 打开 `game/project.godot`，按 F5。

## 操作

| 操作 | 按键 |
| :--- | :--- |
| 选塔 / 放置 | 点底部塔位（或按 1–8），再点空地；按住 Shift 可以连续放 |
| 取消 | 右键，或 Esc |
| 选中已放的塔 | 左键点它 |
| 升级 / 出售 / 切换目标 | U / X / Tab |
| 法术 | Q、W、E（先选，再点地图） |
| 开始下一波 / 提前召唤 | 空格 |
| 速度 1x、2x、3x | F |
| 自动开波 | A |
| 暂停 | P |

## 玩法

- **8 种塔**，每种 3 级，之后二选一专精，专精再升 2 级。专精会改变塔的外观和打法，
  比如霜晶碑可以变成冻结敌人，也可以变成范围减速。
- **26 种敌人**：12 种基础、8 种精英、6 种首领。精英各有克制关系（幽灵怕圣光、熔岩史莱姆怕冰霜……），
  首领在第 10、20、30 波出现。
- **5 个法术**，每局带 3 个。
- **37 件遗物**，每过 3 波三选一。
- **4 张地图 × 3 档难度**，每张 30 波；通关后可以继续无尽模式。
- **星尘**：每局结算获得，在「圣所」里换 12 项永久强化。存档在 Godot 的用户数据目录里。

## 验证情况

- **自动对战**：内置的测试机器人（`game/scripts/dev/bot.gd`）在无头模式下打满 30 波。
  普通难度下，草甸、霜语峡谷、熔火锻炉三张图通关；虚空回廊打到第 30 波、输给最终首领。
  所有运行零脚本错误。
- **Windows 版**：最终导出的 exe 实际运行过（窗口模式截图和无头模式各一次），标题画面正常，日志无报错。
- **Web 版**：在内置 Chromium 浏览器里实际走了一遍：标题 → 选图 → 进入战斗 → 悬停塔位看提示框，
  中文显示正常，控制台零报错。最终导出的版本又确认了一次标题画面。

**关于字体**：Web 版的中文曾经显示成方框。原因是标签没有用到主题字体；修复方式是在每个标签和按钮上
显式指定字体，并把字体设为工程默认字体。字体另外烘焙成了位图字体，它对这次修复是否必要没有单独验证。

## 已知限制

- 数值只用机器人调过，没有真人试玩。困难和噩梦难度只跑过一轮，难度曲线可能需要再调。
- Web 版只在内置 Chromium（WebGL 2）里验证过，其他浏览器没有测。
- 塔、地形和界面图标是代码生成的，精细度不如 pixelfx 的特效。
- 只支持鼠标和键盘，没有做触屏和手柄。

## 目录

    build/windows/      Windows 可玩版（exe + pck）
    build/web/          Web 版（index.html + wasm + pck）
    game/               Godot 工程
      scripts/core/     自动加载：存档、特效播放、美术接口、音频、界面主题
      scripts/data/     塔、敌人、地图、遗物、法术、永久强化的数据
      scripts/world/    战斗：路径、敌人、塔、弹道、波次、战斗控制器
      scripts/ui/       HUD 与菜单
      scripts/dev/      测试机器人、特效画廊（不进入导出包）
      assets/fx/        pixelfx 导出的特效精灵表
      assets/art/       地形、塔、图标
      assets/audio/     合成的音效与配乐
      assets/fonts/     像素字体（位图字体 + TTF 源文件 + 许可证）
    tools/              素材管线（Node 脚本）
    docs/screenshots/   截图
    _vendor/pixelfx/    pixelfx 仓库（MIT）
    _tools/godot/       Godot 编辑器与 Windows / Web 导出模板

## 重新生成素材

需要 Node 18 以上。在 `tools/` 的上一级目录运行：

    node tools/build-fx.mjs       # 从 pixelfx 渲染特效精灵表，写入 game/assets/fx 和清单
    node tools/build-art.mjs      # 地形、塔、图标
    node tools/build-audio.mjs    # 音效与配乐
    godot --headless --path game -s res://tools/bake_font.gd    # 重新烘焙位图字体

改了游戏里的文字之后要重新烘焙字体：位图字体只包含脚本里出现过的字符。
地图的路线同时写在 `game/scripts/data/maps.gd` 和 `tools/art/maps.mjs` 里，两处要保持一致。

导出预设（`game/export_presets.cfg`）里的模板路径指向 `_tools/godot/templates`。
如果移动了这个文件夹，在 Godot 的「项目 → 导出」里重新指定模板。

## 素材与许可

- **pixelfx**（特效）：MIT License，© Patch、© Hugo Duprez。<https://github.com/patch-gg/pixelfx>
- **Fusion Pixel Font**（像素字体）：SIL Open Font License 1.1，许可证见 `game/assets/fonts/OFL.txt`。
- **Godot Engine**：MIT License。
- 塔、地形、图标、音效与配乐由本项目的脚本生成。
