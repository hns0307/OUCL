# EasyTier 联机独立分支

以 OUCL 0.4.0 的提交 7e27469e 为基线。联机来自 92e3f456，包含 390bd673 的迟到快照修复。应用入口为工具箱的联机中心，主进程接口为 multiplayer.v1。

## 联机中心

从 [EasyTier 2.6.4 官方发行页](https://github.com/EasyTier/EasyTier/releases/tag/v2.6.4) 下载 `easytier-windows-x86_64-v2.6.4.zip`，在联机中心选择导入。OUCL 校验官方归档摘要，所用引擎由用户从上游取得。主机使用 OUCL 启动 Minecraft 并开放局域网世界。选择受管会话，核对检测到的游戏端口或手动指定。分享房间邀请码后，来宾可在 Minecraft 中连接联机中心给出的本机地址。

默认尝试同一局域网。跨网络时双方须按联机中心要求预配同一获准私有 EasyTier 节点及其固定公钥，并使用获准网络。关闭房间会撤销 OUCL 的连接，Minecraft 自己开放的局域网世界由游戏管理。联机身份与 Minecraft 服务器的账号认证分别处理。

EasyTier 2.6.4 使用 LGPL-3.0。OUCL 用独立进程调用用户从上游取得的归档。双机实际进游戏、跨网 P2P 和私有中继待实测。

## 验证

- TypeScript、ESLint 和 Windows 构建通过。全量测试 1011 项，1007 通过、4 跳过、0 失败。
- 联机组件夹具验证了迟到房间状态和隐藏页面暂停轮询。可运行 `node --test tests/components/multiplayer-center/component-harness.cjs` 复验。
- Electron 45 在独立应用数据目录中打开联机中心，确认 `multiplayer.v1` 和房间快照可用，其他三项中心能力没有声明。构建后可运行 `pnpm exec electron scripts/electron-multiplayer.cjs` 复验。
