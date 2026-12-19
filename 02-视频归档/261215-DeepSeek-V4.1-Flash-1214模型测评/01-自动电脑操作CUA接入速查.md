# DeepSeek-V4.1-Flash-1214 自动电脑操作（CUA）接入速查

> - **适用模型**：`DeepSeek-V4.1-Flash-1214` 及后续版本（DeepSeek 开放平台沿用 `deepseek-flash` 模型名，接口与价格不变；旧版 `1017` 与 `V4-Pro` 未针对 CUA 专项训练，不建议使用）
> - **官方权威文档**：[DeepSeek API 指南 · 自动电脑操作](https://api-docs.deepseek.com/zh-cn/guides/computer_use/) · [API 更新日志（2026-12-14）](https://api-docs.deepseek.com/zh-cn/updates/)
> - **整理核对日期**：2026-12-14（后续如参数或客户端版本变更，请以官方文档为准）

本文基于 DeepSeek 官方文档与本期 27 分钟 B 站运营三连实测经验，提炼出在 **DeepSeek Harness**、**Codex** 以及 **Claude Code / Cursor / VS Code（本地 MCP）** 中启用自动电脑操作的最短配置路径与避坑提醒。

---

## 一、上手前先看：环境限制与实用建议

- **系统门槛**：目前仅支持 **Windows 11 x64** 与 **macOS 14 及以上**，**不支持 WSL**。
- **Windows 常见中断项**：**锁屏状态**或弹出 **用户账户控制（UAC）** 管理员确认框时，智能体会被拦截，必须先解锁或手动点掉弹窗才能继续。
- **部分系统应用受限**：Windows 与 macOS 的部分系统内置应用不支持自动化操作。
- **速度与精度调优**：官方建议配合 **PTC 模式** 使用；如果任务对点击时机要求精确或需要连续快速输入，可在设置中**关闭动画**。
- **前后台控制与权限边界**：默认优先在后台模拟按键和鼠标，减少抢占前台光标；若个别软件必须前台或直接接管系统键鼠，可在插件设置中手动开启「允许请求使用系统鼠标和键盘」。授权前请确认目标应用的使用条款允许自动化操作。

---

## 二、方式一：DeepSeek Harness（DSH）内置启用（最省事）

1. 下载或升级 [DeepSeek Harness 桌面端](https://www.deepseek.com/harness/) 至 **`0.3.0-rc2` 及以上版本**。
2. 在左侧栏打开 **插件 → 内置插件配置**，开启 **自动电脑操作**（默认关闭）。
3. **macOS 额外步骤**：打开「自动电脑操作」插件详情页，为 **辅助功能** 和 **屏幕录制** 分别点击「申请权限」，在系统设置中放行对应辅助程序（若列表中没有需手动拖入），返回详情页确认两项均显示「已允许」。
4. 在对话中直接下达任务即可。当 DSH 请求访问某个应用时，核对应用名称并点击 **允许**（可按需勾选记住本次授权）；智能体只能操作你已授权的应用。

> 若从源码自行构建 DeepSeek Harness，请按官方说明配置[辅助程序签名](https://deepseek-harness.github.io/deepseek-harness/guide/computer-use#building-from-source-permissions-and-security)，避免 macOS 反复弹窗或 Windows 阻止运行。

---

## 三、方式二：Codex 等自带 CUA 能力的应用

**DeepSeek-V4.1-Flash-1214** 可直接对接内置电脑操作能力的应用（如 Codex、Cua Driver / [trycua](https://cua.ai/cua-driver)），无需安装 DeepSeek Harness，只需将模型指向新版 `deepseek-flash`。

以 **Codex** 为例：

1. 按 [DeepSeek Codex 配置指南](https://api-docs.deepseek.com/zh-cn/quick_start/agent_integrations/codex.md) 完成接入；如此前运行过旧版一键脚本，请重新运行最新版脚本并选第 1 项刷新 `models.json` 以开启自动电脑操作，重启后选择 `deepseek-flash`。
2. 在输入框输入 `@computer`，按回车选中 **Computer**，随后输入任务指令发送即可。

---

## 四、方式三：通过本地 MCP 接入 Claude Code / Cursor / VS Code

对于本身不带电脑操作能力的工具，可以利用 DeepSeek Harness 内置的本地 `stdio` MCP 服务（`dsh --profile cua-mcp`）桥接桌面操作。

### 1. 安装 `dsh` 命令行并完成权限授权

1. 安装最新版 [DeepSeek Harness 桌面端](https://www.deepseek.com/harness/)。
2. 打开桌面端，在 macOS 顶栏 **DeepSeek Harness** 菜单或 Windows **应用** 菜单中选择 **管理 dsh 命令… → 安装**（按提示完成管理员认证）。
3. 新开终端验证安装：
   - **Windows**：运行 `dsh --version`，确认能输出版本号。
   - **macOS**：运行 `which dsh`，记下绝对路径（通常为 `/usr/local/bin/dsh`）。
4. 按上文「方式一」完成系统权限授权（已授权可跳过）。

### 2. 授权策略说明（重要）

- `DSH_CUA_CONSENT="elicit"`（**默认推荐**）：模型每次请求访问新应用时，客户端都会询问你是否放行。
- `DSH_CUA_CONSENT="allow"`（**仅限无人值守**，如 `claude -p`）：会自动批准本次连接中的**所有应用访问请求**，使用前务必评估风险并明确不可越界的操作红线。

### 3. 接入 Claude Code

**Windows（在 `cmd.exe` 中执行）：**

```bat
claude mcp add-json dsh_cua "{\"type\":\"stdio\",\"command\":\"cmd\",\"args\":[\"/c\",\"dsh\",\"--profile\",\"cua-mcp\"],\"env\":{\"DSH_CUA_CONSENT\":\"elicit\"},\"timeout\":600000,\"alwaysLoad\":true}"
```

**macOS（将 `/absolute/path/to/dsh` 替换为 `which dsh` 输出）：**

```sh
claude mcp add-json dsh_cua '{"type":"stdio","command":"/absolute/path/to/dsh","args":["--profile","cua-mcp"],"env":{"DSH_CUA_CONSENT":"elicit"},"timeout":600000,"alwaysLoad":true}'
```

> 默认仅在当前项目生效；如需在所有项目中可用，请在 `add-json` 后追加 `--scope user`。完成后运行 `claude mcp list`，确认 `dsh_cua` 状态为 `✔ Connected`。

### 4. 接入 Cursor / VS Code 等其他 MCP 客户端

将以下条目写入对应客户端的 MCP 配置文件（如使用 VS Code 的 `.vscode/mcp.json`，需将顶层键 `mcpServers` 改为 `servers`）：

**Windows：**

```json
{
  "mcpServers": {
    "dsh_cua": {
      "type": "stdio",
      "command": "cmd",
      "args": ["/c", "dsh", "--profile", "cua-mcp"],
      "env": { "DSH_CUA_CONSENT": "elicit" }
    }
  }
}
```

**macOS（替换 `dsh` 绝对路径）：**

```json
{
  "mcpServers": {
    "dsh_cua": {
      "type": "stdio",
      "command": "/absolute/path/to/dsh",
      "args": ["--profile", "cua-mcp"],
      "env": { "DSH_CUA_CONSENT": "elicit" }
    }
  }
}
```

---

## 五、结合本期实测的实战建议

- **最适合的场景**：步骤繁琐、跨桌面软件与网页后台、**不赶时间**的长程杂活（本期跑满 27 分钟、交互 237 次仅消耗 **¥1.94**），让它在后台慢慢做，人只在最后把关点击发送、投稿或付款。
- **明确写死“停在哪里”**：下指令时用一句话明确禁止动作（例如“填好回复框停着，千万别点发布”“只点存草稿，绝不点立即投稿”），实测模型在明确约束下能稳住红线。
- **不适合的场景**：需要秒级响应的高频前台交互，以及需要频繁触发管理员弹窗或跨锁屏长时间无人值守的任务。
