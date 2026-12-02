# OUCL 插件协作规则

本仓库维护 KnitCraftLauncher 内置的社团插件。默认使用中文沟通。插件以 `plugins/<name>/manifest.ts` 声明版本、宿主 SDK、依赖及能力，由 `edition.json` 登记随包项和首次启用项。

在 [KnitCraftLauncher](https://github.com/hns0307/KnitCraftLauncher) 检出与插件修订兼容的主仓库，按其 AGENTS.md 和构建入口完成验证。IPC、存储和任务恢复继续遵循宿主的现有契约。架构及契约变更按宿主协作规则确认授权。分发依赖在主进程核验可信来源与签名，并由用户确认具体操作。

提交采用 Conventional Commits。变更应在校园版验证插件加载、启停和涉及的业务路径。
