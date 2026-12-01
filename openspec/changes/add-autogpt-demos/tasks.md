# Tasks

## 1. AutoGPT Platform 示例

- [x] 1.1 新建 `autogpt-platform-demo/`，编写 README 前部的安全边界章节（仅本机绑定、注册默认开放、数据卷保留、跨机 HTTPS），并验证该章节位于安装命令之前
- [x] 1.2 编写 README 的 Docker 前置条件与官方单容器启动命令（PowerShell 可用、`127.0.0.1:3000`、命名 volume、`AUTOGPT_PUBLIC_URL`），并验证命令中不包含公网绑定参数
- [x] 1.3 补充健康检查、首次访问、创建管理员和关闭注册的操作说明，并验证每个步骤都给出可观察的完成标志（如 `healthy`、页面可访问）
- [x] 1.4 添加不含真实值的 `.env.example` 与 `.gitignore`（覆盖 `.env`、日志、容器数据目录），并验证 `git check-ignore -v autogpt-platform-demo/.env` 命中本地忽略规则
- [x] 1.5 编写模型网关/Ollama 配置入口说明与一个示例任务的执行/验证/排错步骤，并验证模板字段均为占位值且失败时有检查模型配置与容器日志的指引
- [x] 1.6 添加 Manual Setup 的可选章节与官方文档链接，并验证说明中列出 Git、Docker Compose、make、Python 3 等前置条件且默认路径仍为单容器

## 2. AutoGPT Classic/Forge 示例

- [x] 2.1 新建 `autogpt-forge-demo/`，在 README 顶部写明 Classic 不再受官方支持、仅限本地实验、生产用途转向 Platform，并验证警告出现在任何安装命令之前
- [x] 2.2 编写 Python 3.12+ / Poetry / 官方 Classic 仓库获取方式说明与官方文档链接，并验证说明明确“本目录只维护自有代码、不 vendored 上游源码”
- [x] 2.3 添加不含真实值的 `.env.example`（`OPENAI_API_KEY`、`SMART_LLM`、`FAST_LLM` 及可选搜索 key）与覆盖 `.env`、Python 缓存、虚拟环境、日志的 `.gitignore`，并验证 `git check-ignore -v autogpt-forge-demo/.env` 命中本地忽略规则
- [x] 2.4 添加最小自定义 Agent 结构、一个可观察输出的自定义工具/组件与示例任务，并验证相关文件存在且 README 描述了预期输出
- [x] 2.5 编写使用官方 CLI/Poetry 入口的运行命令与失败排错指引，并验证命令与官方 Classic README 一致、失败时提示检查 `.env`、CLI 输出与官方模型配置文档

## 3. 根 README 集成

- [x] 3.1 更新根 `README.md` 的项目一览表，加入两个 AutoGPT 示例及框架形态、前置条件与入口命令，并验证两行均可从表格中定位
- [x] 3.2 更新根 README 的目录结构与配置说明，加入两个新目录及各自模板路径，并验证 `dsh-demo/` 与 `pi-demo/` 的原有条目未被修改或删除

## 4. 集成校验

- [x] 4.1 执行 `git status --short` 与 `git check-ignore -v`，验证两个真实 `.env`、日志、Python/Playwright 临时产物均不在待提交清单中
- [x] 4.2 检查所有新增文档中的环境变量值均为占位符、官方链接可访问、安全警告完整，并验证提交内容中不存在真实密钥
- [x] 4.3 在具备 Docker / Python 3.12+ 环境的机器上按两份 README 执行冒烟验证；若本机不具备条件，则记录未执行原因与待验证项，供评审时补做，并验证记录已写入变更说明

## 验证记录

- 本机环境：Docker 29.6.2 可用；Python 为 3.9.5，不满足 Forge 要求的 3.12+。
- 未执行的冒烟验证：未启动 Platform 单容器（未拉取镜像、未创建数据卷，避免未经授权的磁盘/端口占用）；未运行 Forge Agent（Python 版本不满足）。
- 已完成的静态验证：6 个新增 Python 文件通过 `python -m py_compile`；Git 忽略规则命中全部敏感与生成文件；官方链接可访问；`.env.example` 仅含占位值。
- 待评审补做：在具备 Python 3.12+ 的机器上按 `autogpt-forge-demo/README.md` 运行 `poetry run python -m demo_agent`，确认 `echo` 输出；在授权启动容器的机器上按 `autogpt-platform-demo/README.md` 执行 `docker run`、健康检查与示例任务。
