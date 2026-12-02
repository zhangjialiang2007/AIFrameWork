# AutoGen 0.4 最小团队示例

> **版本提示：AutoGen 0.4 采用分层、事件驱动架构（`autogen-core` / `autogen-agentchat` / `autogen-ext`），API 与 0.2 不兼容。本示例的运行入口是异步团队会话，不能直接套用 0.2 版命令；从旧版迁移请参考官方 [Migration Guide for v0.2 to v0.4](https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/migration-guide.html)。**

本目录只保存本仓库自有代码，不复制或修改 AutoGen 上游源码。框架内部细节以[官方 0.4 文档](https://microsoft.github.io/autogen/0.4.6/)为准。

## 环境隔离（先读）

- 本示例依赖 0.4 系列分层包；**不要与 `pyautogen`（0.2 单体包）装在同一环境**，两者导入路径与 API 互不兼容。
- 对照 0.2 示例时，请分别创建独立虚拟环境（见下方命令）。
- 前置条件：Python 3.10+（AutoGen 0.4 的最低要求）。

## 创建环境与安装依赖

在 PowerShell 中执行：

```powershell
cd autogen-0.4-demo
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

`requirements.txt` 把 `autogen-agentchat` 与 `autogen-ext[openai]` 固定为同一 0.4 版本，避免混装：

```powershell
python -m pip show autogen-agentchat autogen-core autogen-ext
```

## 配置模型网关

编辑本地 `.env` 填写真实值（该文件被 Git 忽略，不会提交）；若文件不存在，按下方字段手动新建：

```powershell
notepad .env
```

`.env` 内容（均为本地占位示例，真实值不要提交）：

```dotenv
OPENAI_BASE_URL=https://your-gateway.example.com/v1
OPENAI_API_KEY=your-api-key
OPENAI_MODEL=your-model-name
```

三个变量分别对应 OpenAI 兼容接口的 Base URL、API Key 与模型名；模型名必须是网关实际支持的值。脚本用它们构造 `OpenAIChatCompletionClient`，并显式声明工具调用能力以适配第三方网关。`.env` 已被 `.gitignore` 排除。

## 运行示例

```powershell
python main.py
```

脚本通过 `asyncio.run()` 启动异步团队会话，并向团队提交任务：

```text
请调用 echo 工具，内容是：hello autogen 0.4
```

## 预期输出与验证点

1. 终端打印 `AssistantAgent` 的工具调用消息，能看到 `echo` 工具被调用。
2. 工具返回结果包含 `echo: hello autogen 0.4`，表明模型请求、工具执行与结果回填链路可用。
3. 助手输出 `TERMINATE` 后团队停止；兜底终止条件为 `MaxMessageTermination(max_messages=10)`，两者任一满足即结束。

## 代码要点

- `echo(text)` 是示例工具，作为带类型注解与文档字符串的异步函数传给 `AssistantAgent(tools=[...])`。
- `RoundRobinGroupChat` 编排单个助手，用 `TextMentionTermination("TERMINATE") | MaxMessageTermination(10)` 组合终止条件。
- 网关配置统一从环境变量读取；缺失变量时脚本直接报错并列出缺少的项。
- `reflect_on_tool_use=True` 让助手在工具执行后产出最终文本，从而能命中 `TERMINATE` 终止条件。

## 故障排查

| 现象 | 处理 |
| --- | --- |
| `ModuleNotFoundError: autogen_agentchat` | 确认已激活 `.venv` 并执行 `python -m pip install -r requirements.txt` |
| 导入报错或 API 不存在 | 多半是混装了 0.2 单体包；删除环境后按本目录步骤重建，并用 `pip show` 核对未安装 `pyautogen` |
| Python 版本报错 | 升级到 3.10+ 后重建虚拟环境 |
| `缺少环境变量：...` | 检查 `.env` 文件是否存在且三项均已填写 |
| 模型请求失败 | 核对 `OPENAI_BASE_URL`、`OPENAI_API_KEY`、`OPENAI_MODEL` 与网关实际配置 |
| 工具调用未被模型触发 | 确认网关模型支持 function calling，且 `OPENAI_MODEL` 与网关实际模型名一致 |
| 团队不结束 | 检查助手系统消息中的 `TERMINATE` 指令；`MaxMessageTermination(10)` 会兜底结束 |

## 参考链接

- 官方 0.4 文档：<https://microsoft.github.io/autogen/0.4.6/>
- 官方迁移指南（v0.2 → v0.4）：<https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/migration-guide.html>
- 官方仓库：<https://github.com/microsoft/autogen>
