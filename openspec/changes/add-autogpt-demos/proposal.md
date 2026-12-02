# Proposal

## Why

当前工程已收录 DeepSeek DSH 与 pi-agent-core 示例，但缺少 AutoGPT 框架的对照示例。用户希望同时覆盖官方 AutoGPT Platform（自托管平台）与 AutoGPT Classic/Forge（Python Agent 框架），便于在同一仓库中比较不同形态的 Agent 使用方式；同时需要明确标注 Classic 已不受官方支持的安全风险。

## What Changes

- 新增 `autogpt-platform-demo/`：以官方单容器 Quick Setup 为主、Manual Setup 为可选，提供 Docker 启动说明、模型网关配置示例、示例任务、验证步骤与安全注意事项。
- 新增 `autogpt-forge-demo/`：基于官方 Classic/Forge 提供最小自定义 Agent 示例，说明 Python 3.12+ / Poetry 前置条件、环境变量模板、示例工具与运行命令，并标注 Classic 不再受支持的风险。
- 两个示例目录均提供 `.gitignore` 与本地 `.env`（仅占位值，已忽略），确保密钥、依赖缓存和运行时数据不进入 Git。
- 更新根 `README.md`，将 AutoGPT 两个示例纳入项目一览、目录结构与运行说明。
- 不改动现有 `dsh-demo/` 与 `pi-demo/` 的运行逻辑。

假设：Platform 示例以官方文档推荐的 `significantgravitas/autogpt` 单容器镜像为默认路径；Forge 示例只在本仓库保存自有示例代码与说明，不复制或修改 AutoGPT 上游源码。

## Capabilities

### New Capabilities

- `autogpt-platform-demo`: 定义 AutoGPT Platform 自托管示例应具备的配置、启动、验证、示例任务与安全边界。
- `autogpt-forge-demo`: 定义 AutoGPT Classic/Forge 自定义 Agent 示例应具备的项目结构、运行入口、工具演示与风险提示。

### Modified Capabilities

无。

## Impact

- 新增目录：`autogpt-platform-demo/`、`autogpt-forge-demo/`。
- 新增前置条件：Docker（Platform）、Python 3.12+ 与 Poetry（Forge）。
- 新增本地配置：两个示例各自的 `.env`（仅占位值，已忽略）；模型密钥只通过本地 `.env` 或 Platform 数据卷管理。
- 文档变更：根 `README.md` 增加两个示例的入口与说明。
- 兼容性：无破坏性变更；现有示例不受影响。
