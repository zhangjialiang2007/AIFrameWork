# AIFrameWork

本工程用于集中存放各类 AI 框架 / Agent SDK 的示例项目。每个子目录都是一个可独立运行的最小示例，包含自己的依赖清单、`tsconfig.json` 和环境变量配置。

## 项目一览

| 目录 | 框架 / 能力 | 运行入口 | 说明 |
| --- | --- | --- | --- |
| `dsh-demo/` | `@deepseek-ai/dsh`（DeepSeek CLI） | `npm run dev` | 以 headless 模式调用官方 CLI，通过 `dsh.patch.yml` 接入 OpenAI 兼容网关，并解析 NDJSON 事件流 |
| `pi-demo/` | `@earendil-works/pi-agent-core` / `pi-ai` | `npm run dev`、`npm run server` | 演示模型配置、自定义工具（`echo`）与工具调用链路；Web 版提供会话管理、SSE 流式输出与消息观测 |

## 环境要求

- Node.js 与 npm（建议 Node 20 LTS 及以上）
- 可访问的 OpenAI 兼容模型网关（如官方 OpenAI、DeepSeek、Ollama、OneAPI 等）
- `dsh-demo` 额外要求全局安装 DSH CLI：

  ```bash
  npm install -g @deepseek-ai/dsh
  ```

## 配置

两个示例均从各自项目根目录的 `.env` 读取配置。请在对应目录中新建 `.env`：

```dotenv
OPENAI_BASE_URL=https://your-gateway.example.com/v1
OPENAI_API_KEY=your-api-key
OPENAI_MODEL=your-model-name
```

| 变量 | 作用 | 备注 |
| --- | --- | --- |
| `OPENAI_BASE_URL` | OpenAI 兼容接口的 Base URL | `dsh-demo` 通过 `dsh.patch.yml` 注入；`pi-demo` 直接构造 Provider |
| `OPENAI_API_KEY` | 网关 API Key | 禁止提交到 Git |
| `OPENAI_MODEL` | 模型名称 | `dsh-demo` 默认 `deepseek-flash`；`pi-demo` 默认 `gpt-4o-mini` |
| `PORT` | Web 服务端口 | 仅 `pi-demo`，默认 `3100` |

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

## 目录结构

```text
AIFrameWork/
├── dsh-demo/
│   ├── dsh.patch.yml      # DSH headless 配置覆盖（模型路由）
│   ├── src/index.ts       # 启动 CLI、解析 NDJSON 事件
│   └── ReadMe.md          # DSH CLI 补充安装说明
└── pi-demo/
    ├── src/
    │   ├── agent.ts       # 模型 Provider、echo 工具、Agent 工厂
    │   ├── index.ts       # CLI 入口
    │   └── server.ts      # Express Web 服务与 SSE 推送
    ├── public/            # 聊天页面与观测面板
    └── data/sessions/     # 运行时生成的会话 JSON（已忽略）
```

## Git 提交说明

- 两个子项目均各自维护 `.gitignore`，已忽略 `node_modules/`、`.env*`、`*.log` 及运行时产物。
- 新增示例时，请参照现有子项目：在项目根目录添加 `package.json`、`tsconfig.json`、`.gitignore` 和 `.env.example`（如需）。
- 首次提交前建议执行：

  ```bash
  git status --short
  git check-ignore -v dsh-demo/.env pi-demo/.env pi-demo/server.out.log pi-demo/.playwright-cli/console-2026-11-24T08-07-47-034Z.log
  ```
