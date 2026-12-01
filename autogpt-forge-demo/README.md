# AutoGPT Classic/Forge 自定义 Agent 示例

> **风险提示：AutoGPT Classic 已不再受官方支持，依赖不再更新，存在已知安全问题。本示例仅用于本地学习与实验，不提供生产部署或公网暴露指引。生产用途请选择 AutoGPT Platform 或其他受支持框架。**

本目录只保存本仓库自有代码与配置模板，不复制、不修改 AutoGPT 上游源码。Forge 的组件与 Agent 机制请以底部官方文档和官方仓库为准。

## 本示例包含什么

- `demo_agent/components/echo.py`：自定义 Forge 组件，提供 `echo` 命令，把输入文本原样返回。
- `demo_agent/agent.py`：基于官方 `ForgeAgent` 的 `DemoAgent`，挂载 `echo` 组件，并用 OpenAI 兼容接口生成工具参数。
- `demo_agent/app.py` 与 `demo_agent/__main__.py`：与官方 `forge.app:app` 等价的启动入口，但使用 `DemoAgent`。

## 前置条件

- Python 3.12+
- Poetry
- Git
- 从官方仓库获取的 AutoGPT Classic 源码

验证版本：

```powershell
python --version
poetry --version
```

## 准备官方 Classic 环境

```powershell
git clone https://github.com/Significant-Gravitas/AutoGPT.git
cd AutoGPT/classic
poetry install
```

官方说明：<https://github.com/Significant-Gravitas/AutoGPT/blob/master/classic/README.md>

## 配置

复制本示例的占位符模板为本目录 `.env`：

```powershell
Copy-Item <本仓库>\autogpt-forge-demo\.env.example <本仓库>\autogpt-forge-demo\.env
```

填写 `OPENAI_API_KEY`、`OPENAI_BASE_URL` 和 `SMART_LLM`。`.env` 已被忽略，请勿提交真实密钥。

官方 Classic 配置字段（`SMART_LLM`、`FAST_LLM`、搜索服务 key 等）以官方 README 为准。

## 运行官方基线（可选）

在 `AutoGPT/classic` 目录中执行官方入口：

```powershell
poetry run python -m forge
poetry run autogpt
poetry run serve --debug
```

官方 `forge.app:app` 固定实例化 `ForgeAgent`，因此基线入口不会自动加载本示例的自定义组件；自定义 Agent 请用下面的入口。

## 运行本示例自定义 Agent

在 PowerShell 中把本示例目录与官方 Forge 包目录加入 `PYTHONPATH`：

```powershell
$env:PYTHONPATH = "<本仓库>\autogpt-forge-demo;<AutoGPT仓库>\classic\forge"
cd <AutoGPT仓库>\classic
poetry run python -m demo_agent
```

启动成功后会看到 Agent 服务运行在 `http://localhost:8000`。

## 示例任务与预期输出

向 Agent 提交任务：

```text
请调用 echo 工具，内容是：hello forge agent
```

预期链路：

1. `DemoAgent.propose_action()` 通过 OpenAI 兼容接口生成 `echo` 参数；模型不可用时回退到固定文本 `hello forge agent` 并给出原因。
2. Forge 执行 `echo` 命令，返回 JSON 字符串，例如：

   ```json
   {
     "received": "hello forge agent"
   }
   ```

3. 在 CLI 日志或 Agent 执行步骤中看到该输出，即表示模型调用、工具执行与结果回填链路可用。

## 故障排查

| 现象 | 处理 |
| --- | --- |
| `ModuleNotFoundError: forge` | 检查 `PYTHONPATH` 是否包含 `<AutoGPT仓库>\classic\forge`，并确认已在 `classic` 目录执行 `poetry install` |
| `ModuleNotFoundError: demo_agent` | 检查 `PYTHONPATH` 是否包含 `<本仓库>\autogpt-forge-demo` |
| 模型调用失败 | 检查 `.env` 中的 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、`SMART_LLM`；示例会回退到固定参数，但日志会说明原因 |
| 端口冲突 | 修改 `.env` 中的 `PORT` 后重新启动 |
| Forge 组件/命令定义有疑问 | 查阅底部官方组件文档与 `classic/forge/forge/components` 源码 |

## 参考链接

- AutoGPT Classic 概览：<https://docs.agpt.co/classic/>
- Forge 入门：<https://docs.agpt.co/classic/forge/get-started>
- Component Agent 介绍：<https://docs.agpt.co/classic/forge/component-agent-introduction>
- 官方 Classic README：<https://github.com/Significant-Gravitas/AutoGPT/blob/master/classic/README.md>
