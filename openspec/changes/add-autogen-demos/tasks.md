# Tasks

## 1. AutoGen 0.2 示例

- [x] 1.1 新建 `autogen-0.2-demo/`，在 README 顶部标注 0.2 为旧版 API、仅用于对照学习并链接官方迁移文档，验证警告出现在任何安装命令之前
- [x] 1.2 添加仅固定 0.2 系列 AutoGen 的依赖清单与独立虚拟环境说明，验证清单中不含 0.4 分层包且 README 明确不可与新版混装
- [x] 1.3 添加仅含占位值的本地 `.env`（`OPENAI_BASE_URL`、`OPENAI_API_KEY`、`OPENAI_MODEL`），忽略规则覆盖 `.env`、`.venv/`、`__pycache__/`、日志的 `.gitignore`，验证 `git check-ignore -v autogen-0.2-demo/.env` 命中本地忽略规则
- [x] 1.4 实现最小双 Agent 会话脚本，包含回显工具、从环境变量读取网关配置与显式终止条件，验证脚本通过语法编译检查且输出包含工具返回结果
- [x] 1.5 编写 README 的运行命令、示例任务、预期输出与失败排错指引，验证命令与依赖清单一致、失败时提示检查 `.env` 三项配置且官方链接存在

## 2. AutoGen 0.4 示例

- [x] 2.1 新建 `autogen-0.4-demo/`，在 README 顶部标注 0.4 为分层、事件驱动架构并链接官方迁移文档，验证说明强调运行入口与 0.2 版不同
- [x] 2.2 添加仅固定 0.4 系列分层包的依赖清单与独立虚拟环境说明，验证清单中不含 0.2 单体包且 README 明确不可与旧版混装
- [x] 2.3 添加仅含占位值的本地 `.env`（`OPENAI_BASE_URL`、`OPENAI_API_KEY`、`OPENAI_MODEL`），忽略规则覆盖 `.env`、`.venv/`、`__pycache__/`、日志的 `.gitignore`，验证 `git check-ignore -v autogen-0.4-demo/.env` 命中本地忽略规则
- [x] 2.4 实现最小团队编排会话脚本，包含从环境变量构造的模型客户端、回显工具与显式终止条件，验证脚本通过语法编译检查且输出包含工具返回结果与终止原因
- [x] 2.5 编写 README 的运行命令、示例任务、预期输出与失败排错指引，验证命令与依赖清单一致、失败时提示检查 `.env` 三项配置且官方链接存在

## 3. 根 README 集成

- [x] 3.1 更新根 `README.md` 项目一览表，加入两个 AutoGen 示例及版本、运行入口与说明，验证两行均可从表格中定位
- [x] 3.2 更新根 README 的环境要求、配置说明、运行示例与目录结构，加入两个新目录及各自模板路径，验证 `dsh-demo/`、`pi-demo/`、`autogpt-*` 原有条目未被修改或删除

## 4. 集成校验

- [x] 4.1 执行 `git status --short` 与 `git check-ignore -v`，验证两个真实 `.env`、虚拟环境与 Python 临时产物均不在待提交清单中
- [x] 4.2 检查所有新增文档中的环境变量值均为占位符、官方链接与迁移文档链接存在、两代依赖清单互不混装，并验证提交内容中不存在真实密钥
- [x] 4.3 在具备 Python 与可用 OpenAI 兼容网关的机器上按两份 README 执行冒烟验证；若本机不具备条件，则记录未执行原因与待验证项，供评审时补做，并验证记录已写入下方验证记录

## 验证记录

- 本机环境：Python 3.9.5；未安装 `pyautogen` 与 `autogen_agentchat`；未设置 `OPENAI_BASE_URL` / `OPENAI_API_KEY` / `OPENAI_MODEL`；两个示例目录均无真实 `.env`。
- 已完成的静态验证：`main.py` 两个文件均通过 `python -m py_compile`；`git check-ignore -v` 命中两目录的 `.env`、`.venv/`、`__pycache__/`；两个 `.env` 仅含占位值；`sk-` 类真实密钥扫描无命中；0.2 依赖清单仅含 `pyautogen==0.2.35`、0.4 依赖清单仅含 `autogen-agentchat==0.4.6` / `autogen-ext[openai]==0.4.6`，互不混装；官方 0.2 / 0.4 文档与迁移指南链接存在；根 README 新增两行且原有六个示例条目保留。
- 未执行的冒烟验证：未创建虚拟环境、未安装依赖、未调用模型网关。原因：本机 Python 3.9.5 不满足 AutoGen 0.4 的 3.10+ 要求，且无可用网关配置。
- 待评审补做：在 Python 3.10+ 且具备可用 OpenAI 兼容网关的机器上，分别进入两个示例目录创建独立虚拟环境、安装依赖、填写 `.env`，执行 `python main.py`，确认输出包含 `echo: hello autogen 0.2` / `echo: hello autogen 0.4` 及终止原因。
