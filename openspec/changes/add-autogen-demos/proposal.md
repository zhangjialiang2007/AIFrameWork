# Proposal

## Why

当前工程已收录 DSH、pi-agent-core 与 AutoGPT 示例，但缺少微软 AutoGen 的对照示例。AutoGen 的 0.2 与 0.4 两代 API 差异显著（0.2 为单体 `pyautogen`，0.4 为事件驱动的分层架构），用户希望在同一仓库中分别保留两个可独立运行的最小示例，便于按版本对照学习，避免把互不兼容的 API 混进同一个目录。

## What Changes

- 新增 `autogen-0.2-demo/`：基于 0.2 版 `pyautogen`，用 `AssistantAgent` + `UserProxyAgent` 实现一个最小双 Agent 会话（含 echo 工具），提供 README、本地 `.env`、`.gitignore` 与可运行脚本。
- 新增 `autogen-0.4-demo/`：基于 0.4 版 `autogen-agentchat` + `autogen-ext`，用 `AssistantAgent` 加团队/终止条件实现同等功能的最小示例，提供 README、本地 `.env`、`.gitignore` 与可运行脚本。
- 两个示例目录完全独立、各自固定依赖版本，不共用运行时；说明中明确 0.2 是旧版 API、0.4 是分层新架构，并链接官方迁移文档作为权威来源。
- 更新根 `README.md`，把两个示例加入项目一览、环境要求、配置说明、运行示例与目录结构。
- 不改动现有 `dsh-demo/`、`pi-demo/`、`autogpt-*` 示例的运行逻辑。

假设：两个示例都以 Python 实现、经 OpenAI 兼容网关接入模型；示例只维护本仓库自有代码，不 vendored AutoGen 上游源码；具体 API 细节以官方文档为准，示例只保留最小可验证命令。

## Capabilities

### New Capabilities

- `autogen-0.2-demo`: 定义 AutoGen 0.2 版最小 Agent 示例应具备的项目结构、依赖版本、模型接入方式、工具演示与运行验证要求。
- `autogen-0.4-demo`: 定义 AutoGen 0.4 版最小 Agent 示例应具备的分层依赖、模型客户端、团队编排、工具演示与运行验证要求。

### Modified Capabilities

无。

## Impact

- 新增目录：`autogen-0.2-demo/`、`autogen-0.4-demo/`。
- 新增前置条件：Python（各 README 标注实际验证版本）；依赖由各自依赖清单固定版本，避免两代 API 互相污染。
- 新增本地配置：两个示例各自的 `.env`（`OPENAI_BASE_URL` / `OPENAI_API_KEY` / `OPENAI_MODEL`，仅占位值），由各目录 `.gitignore` 排除。
- 文档变更：根 `README.md` 增加两个示例的索引与运行说明。
- 兼容性：无破坏性变更；现有示例不受影响。
