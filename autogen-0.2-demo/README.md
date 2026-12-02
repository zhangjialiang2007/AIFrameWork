# AutoGen 0.2 最小双 Agent 示例

> **版本提示：AutoGen 0.2 是旧版单体 API（`pyautogen`），官方后续演进集中在 0.4 的分层架构。本示例仅用于对照学习，不代表当前推荐架构；从 0.2 迁移请参考官方 [Migration Guide for v0.2 to v0.4](https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/migration-guide.html)。**

本目录只保存本仓库自有代码，不复制或修改 AutoGen 上游源码。框架内部细节以[官方 0.2 文档](https://microsoft.github.io/autogen/0.2/)为准。

## 环境隔离（先读）

- 本示例依赖 `pyautogen` 0.2 系列；**不要与 `autogen-agentchat` / `autogen-ext` 等 0.4 分层包装在同一环境**，两者导入路径与 API 互不兼容。
- 对照 0.4 示例时，请分别创建独立虚拟环境（见下方命令）。
- 前置条件：Python 3.10+（本仓库 Python 示例的统一验证基线）。

## 创建环境与安装依赖

在 PowerShell 中执行：

```powershell
cd autogen-0.2-demo
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

`requirements.txt` 已把 `pyautogen` 固定为 `0.2.35`；安装后可用下面的命令核对版本，确认没有混入 0.4 包：

```powershell
python -m pip show pyautogen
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

三个变量分别对应 OpenAI 兼容接口的 Base URL、API Key 与模型名；模型名必须是网关实际支持的值。`.env` 已被 `.gitignore` 排除。

## 运行示例

```powershell
python main.py
```

脚本会启动 `AssistantAgent`（助手）与 `UserProxyAgent`（用户代理）的对话，并向助手提交任务：

```text
请调用 echo 工具，内容是：hello autogen 0.2
```

## 预期输出与验证点

1. 终端打印用户代理与助手之间的消息，能看到 `echo` 工具调用。
2. 工具返回结果包含 `echo: hello autogen 0.2`，表明模型请求、工具执行与结果回填链路可用。
3. 助手输出 `TERMINATE` 后会话结束；若模型未主动结束，`max_consecutive_auto_reply=3` 与 `is_termination_msg` 会终止会话。

## 代码要点

- `echo(text)` 是示例工具：先通过 `assistant.register_for_llm` 向模型声明，再通过 `user_proxy.register_for_execution` 绑定执行函数。
- `code_execution_config=False` 关闭任意代码执行，示例只运行已注册的回显工具。
- 网关配置统一从环境变量读取；缺失变量时脚本直接报错并列出缺少的项。

## 故障排查

| 现象 | 处理 |
| --- | --- |
| `ModuleNotFoundError: autogen` | 确认已激活 `.venv` 并执行 `python -m pip install -r requirements.txt` |
| 导入报错或 API 不存在 | 多半是混装了 0.4 分层包；删除环境后按本目录步骤重建，并用 `pip show` 核对仅安装 `pyautogen` |
| `缺少环境变量：...` | 检查 `.env` 文件是否存在且三项均已填写 |
| 模型请求失败 | 核对 `OPENAI_BASE_URL`、`OPENAI_API_KEY`、`OPENAI_MODEL` 与网关实际配置 |
| 会话不结束 | 检查助手系统消息中的 `TERMINATE` 指令；本示例同时设置了自动回复上限作为兜底 |

## 参考链接

- 官方 0.2 文档：<https://microsoft.github.io/autogen/0.2/>
- 官方迁移指南（v0.2 → v0.4）：<https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/migration-guide.html>
- 官方仓库：<https://github.com/microsoft/autogen>
