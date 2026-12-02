# OUCL 社团插件

OUCL 是 [KnitCraftLauncher](https://github.com/hns0307/KnitCraftLauncher) 的社团版插件仓库。KnitCraftLauncher 负责游戏下载、Java、账号、实例、任务与 Windows 打包。校园版沿用主版的插件清单，并追加本仓库的插件。

| 插件 | 功能 |
| --- | --- |
| `forum` | 论坛入口、本地草稿与可替换的数据源 |
| `campus-notice` | 社团公告示例、首页卡片和首页替换 |
| `campus-workbench` | 社团工作台和配色示例 |
| `distribution-preview` | 校验签名并预览社团整合包差异 |
| `distribution-execution` | 经用户确认安装、更新和恢复受管社团包 |

论坛默认启用，其余插件可从内置插件页面启用。分发执行还需要受信发布者配置和已登记的游戏目录。

## 构建 OUCL

在 KnitCraftLauncher 源码目录初始化 `.oucl-plugins` 子模块，然后选择校园版。

```powershell
git submodule update --init .oucl-plugins
pnpm install --frozen-lockfile
pnpm exec install-electron
$env:OUCL_EDITION = 'campus'
pnpm package:exe
```

Windows 打包产生 `release/OUCL-<版本>.exe`。便携版继续使用原有 `OUCL.runtime/profile` 和 `OUCL.games`，可以在原目录用新版启动。开发和验收流程见主仓库的 [构建指引](https://github.com/hns0307/KnitCraftLauncher#构建-oucl-社团版)。

旧版启动器可从 [OUCL Releases](https://github.com/hns0307/OUCL/releases) 获取。原工程、验收证据与维护记录可在 [历史快照](https://github.com/hns0307/OUCL/tree/d09544d7dc63c7607c44765c3669d6b3f71d46cb) 查看。
