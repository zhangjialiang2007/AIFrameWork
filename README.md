# AIFrameWork

本工程用于集中存放各类 AI 框架 / Agent SDK 的示例项目。每个子目录都是一个可独立运行的最小示例，包含自己的说明、依赖/环境配置和密钥模板。

## 项目一览

| 目录 | 框架 / 能力 | 运行入口 | 说明 |
| --- | --- | --- | --- |
| `dsh-demo/` | `@deepseek-ai/dsh`（DeepSeek CLI） | `npm run dev` | 以 headless 模式调用官方 CLI，通过 `dsh.patch.yml` 接入 OpenAI 兼容网关，并解析 NDJSON 事件流 |
| `pi-demo/` | `@earendil-works/pi-agent-core` / `pi-ai` | `npm run dev`、`npm run server` | 演示模型配置、自定义工具（`echo`）与工具调用链路；Web 版提供会话管理、SSE 流式输出与消息观测 |
| `autogpt-platform-demo/` | AutoGPT Platform（官方自托管平台） | `docker run ...`（见目录 README） | 单容器启动、健康检查、模型网关配置与示例任务；默认只绑定本机 |
| `autogpt-forge-demo/` | AutoGPT Classic/Forge（Python Agent 框架） | `poetry run python -m demo_agent` | 自定义 Forge 组件与 Agent，演示 `echo` 工具调用；Classic 已不受官方支持，仅限本地实验 |
| `autogen-0.2-demo/` | AutoGen 0.2（旧版单体 `pyautogen`） | `python main.py`（独立 `.venv`） | 双 Agent 会话与 `echo` 工具调用；旧版 API，仅用于对照学习 |
| `autogen-0.4-demo/` | AutoGen 0.4（分层、事件驱动架构） | `python main.py`（独立 `.venv`） | 异步团队会话、模型客户端与终止条件；当前分层架构 |

## 环境要求

- Node.js 与 npm（建议 Node 20 LTS 及以上）
- Docker（仅 `autogpt-platform-demo`，官方建议至少 8 GB 内存）
- Python 3.12+ 与 Poetry（仅 `autogpt-forge-demo`）
- Python 3.10+（仅 `autogen-0.2-demo` / `autogen-0.4-demo`，两者需各自独立虚拟环境）
- 可访问的 OpenAI 兼容模型网关（如官方 OpenAI、DeepSeek、Ollama、OneAPI 等）
- `dsh-demo` 额外要求全局安装 DSH CLI：

  ```bash
  npm install -g @deepseek-ai/dsh
  ```

## 配置

Node/TS 示例从各自项目根目录的 `.env` 读取配置；AutoGPT 示例提供 `.env.example` 模板，AutoGen 示例直接使用本地 `.env`（已忽略）。请在对应目录按下列字段填写 `.env`：

```dotenv
OPENAI_BASE_URL=https://your-gateway.example.com/v1
OPENAI_API_KEY=your-api-key
OPENAI_MODEL=your-model-name
```

| 变量 | 作用 | 备注 |
| --- | --- | --- |
| `OPENAI_BASE_URL` | OpenAI 兼容接口的 Base URL | `dsh-demo` 通过 `dsh.patch.yml` 注入；`pi-demo` 直接构造 Provider；AutoGen 示例从本地 `.env` 读取 |
| `OPENAI_API_KEY` | 网关 API Key | 禁止提交到 Git |
| `OPENAI_MODEL` | 模型名称 | `dsh-demo` 默认 `deepseek-flash`；`pi-demo` 默认 `gpt-4o-mini`；AutoGen 示例由本地 `.env` 指定 |
| `PORT` | Web 服务端口 | `pi-demo` 默认 `3100`；`autogpt-forge-demo` 默认 `8000` |
| `AUTOGPT_PUBLIC_URL` | Platform 访问地址 | 仅 `autogpt-platform-demo`，需与浏览器地址一致 |

> `.env`、日志、依赖目录和运行时会话数据已在各项目的 `.gitignore` 中排除，请勿手动提交密钥或运行数据。

## 运行示例

### dsh-demo

```bash
cd dsh-demo
npm install
npm run dev                         # 使用默认任务
npm run dev -- "请分析当前目录"       # 自定义任务（通过 stdin 传给 dsh）
```

校验补丁配置是否正确：

```bash
npm run dsh -- --dump-config
# 等价于：dsh --profile headless --patch dsh.patch.yml --dump-config
```

### pi-demo

```bash
cd pi-demo
npm install
npm run dev       # CLI 演示：触发 echo 工具并打印完整消息历史
npm run server    # Web 演示：http://localhost:3100
```

Web 版能力：

- 会话新建、列表、详情与删除，会话记录保存在 `data/sessions/`
- 基于 SSE 的流式快照推送，前端可观察 `system` / `user` / `assistant` / `toolResult` 消息
- 页面顶部展示当前 Provider、模型与 Base URL

### autogpt-platform-demo

```powershell
cd autogpt-platform-demo
# 按目录 README 中的 docker run 命令启动（默认仅绑定 127.0.0.1:3000）
docker inspect --format '{{.State.Health.Status}}' autogpt
# 浏览器访问 http://localhost:3000
```

详细步骤与安全边界见 `autogpt-platform-demo/README.md`。

### autogpt-forge-demo

```powershell
cd autogpt-forge-demo
# 先按目录 README 准备官方 Classic 环境，再设置 PYTHONPATH
poetry run python -m demo_agent
```

该示例基于不再受官方支持的 AutoGPT Classic，仅限本地实验；详见 `autogpt-forge-demo/README.md`。

### autogen-0.2-demo

```powershell
cd autogen-0.2-demo
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
notepad .env                  # 填写本地网关信息（文件已忽略）
python main.py                # 双 Agent 会话 + echo 工具
```

AutoGen 0.2 是旧版单体 API，仅用于对照学习；不可与 0.4 分层包装在同一环境。详见 `autogen-0.2-demo/README.md`。

### autogen-0.4-demo

```powershell
cd autogen-0.4-demo
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
notepad .env                  # 填写本地网关信息（文件已忽略）
python main.py                # 异步团队会话 + echo 工具 + 终止条件
```

AutoGen 0.4 采用分层、事件驱动架构，运行入口与 0.2 版不同；需单独建虚拟环境。详见 `autogen-0.4-demo/README.md`。

## 目录结构

```text
AIFrameWork/
├── dsh-demo/
│   ├── dsh.patch.yml      # DSH headless 配置覆盖（模型路由）
│   ├── src/index.ts       # 启动 CLI、解析 NDJSON 事件
│   └── ReadMe.md          # DSH CLI 补充安装说明
├── pi-demo/
│   ├── src/
│   │   ├── agent.ts       # 模型 Provider、echo 工具、Agent 工厂
│   │   ├── index.ts       # CLI 入口
│   │   └── server.ts      # Express Web 服务与 SSE 推送
│   ├── public/            # 聊天页面与观测面板
│   └── data/sessions/     # 运行时生成的会话 JSON（已忽略）
├── autogpt-platform-demo/
│   ├── README.md          # 单容器启动、模型配置、示例任务与安全边界
│   ├── .env.example       # 占位符配置模板
│   └── .gitignore         # 忽略 .env、日志、容器数据目录
├── autogpt-forge-demo/
│   ├── README.md          # Classic 风险提示、环境准备与运行说明
│   ├── .env.example       # 官方 Classic 字段占位模板
│   ├── .gitignore         # 忽略 .env、Python 缓存与运行产物
│   └── demo_agent/        # 自定义 Forge Agent 与 echo 组件
├── autogen-0.2-demo/
│   ├── README.md          # 旧版 API 提示、隔离环境与运行说明
│   ├── requirements.txt   # 固定 pyautogen==0.2.35
│   ├── main.py            # 双 Agent 会话 + echo 工具
│   ├── .env               # 本地网关配置（已忽略）
│   └── .gitignore         # 忽略 .env、虚拟环境与 Python 缓存
└── autogen-0.4-demo/
    ├── README.md          # 分层架构提示、隔离环境与运行说明
    ├── requirements.txt   # 固定 autogen-agentchat / autogen-ext 0.4.6
    ├── main.py            # 异步团队会话 + echo 工具 + 终止条件
    ├── .env               # 本地网关配置（已忽略）
    └── .gitignore         # 忽略 .env、虚拟环境与 Python 缓存
```

## Git 提交说明

- 各子项目均各自维护 `.gitignore`，已忽略 `node_modules/`、`.env*`、`*.log`、Python 缓存及运行时产物。
- 新增示例时，请参照现有子项目：在项目根目录添加说明、`.gitignore` 和 `.env.example`（如需）。
- 首次提交前建议执行：

  ```bash
  git status --short
  git check-ignore -v dsh-demo/.env pi-demo/.env pi-demo/server.out.log pi-demo/.playwright-cli/console-2026-11-24T08-07-47-034Z.log autogpt-platform-demo/.env autogpt-forge-demo/.env autogen-0.2-demo/.env autogen-0.4-demo/.env
  ```
