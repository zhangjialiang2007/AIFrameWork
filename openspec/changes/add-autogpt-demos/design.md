# Design

## Context

工程当前只有 `dsh-demo/` 与 `pi-demo/` 两个 Node/TypeScript 示例，各自独立维护依赖与 `.env`。本次变更面向学习/对照目的，同时引入两种差异很大的 AutoGPT 形态：基于 Docker 的自托管 Platform，以及基于 Python/Poetry 的 Classic/Forge。两者 runtime、配置入口与风险模型不同，不适合塞进同一个示例目录。动机与范围见 `proposal.md`，行为要求见 `specs/autogpt-platform-demo/spec.md` 与 `specs/autogpt-forge-demo/spec.md`。

## Goals / Non-Goals

**Goals:**

- 用两个相互独立的目录分别承载 Platform 与 Forge 示例，读者可按兴趣单独进入。
- 示例默认路径必须能在本地复现，并给出可观察的验证结果。
- 密钥、容器数据与 Python 运行产物默认不进入 Git。
- 对 Classic 不再受支持、平台注册默认开放等风险给出显式提示。

**Non-Goals:**

- 不实现或改写 AutoGPT 上游框架，不把 AutoGPT 源码 vendored 到本仓库。
- 不提供生产部署、公网暴露或高可用方案。
- 不改动 `dsh-demo/` 与 `pi-demo/` 的现有运行逻辑。
- 不引入第三个 Node/TS 轻量 AutoGPT 风格示例（用户本次明确选择 A+B）。

## Decisions

1. **Platform 以官方单容器 Quick Setup 为默认路径**
   - 理由：官方推荐“想使用 AutoGPT”的用户从单容器开始，前置条件最少（只需 Docker），数据集中在 volume，便于清理与备份。
   - 做法：示例 README 给出 Windows PowerShell 可用的 `docker run` 命令，端口绑定 `127.0.0.1:3000`，设置 `AUTOGPT_PUBLIC_URL=http://localhost:3000`，使用命名 volume；同时给出健康检查、访问地址、管理员提升与示例任务。
   - 备选：源码 + Docker Compose 的 Manual Setup。保留为可选章节并指向官方文档，因为该路径需要 Git、make、Python 3 和更大内存，适合开发而非入门。
   - 备选：第三方安装脚本。未采用，避免依赖非官方渠道；仅在官方安装器页面中作为链接出现。

2. **Forge 示例只保存本仓库自有代码，不复制上游仓库**
   - 理由：AutoGPT Classic 代码体积大且已不受支持，复制会造成维护与许可证负担。
   - 做法：示例 README 说明从官方仓库获取 Classic 代码的环境准备步骤，本目录只放最小 Agent 结构、示例工具、`.env.example` 与说明；运行命令沿用官方 CLI/Poetry 入口。
   - 备选：Node/TS 模拟 AutoGPT 循环。未采用，因为用户要的是官方 Classic/Forge 形态。

3. **配置统一采用占位符模板 + 本地忽略**
   - 理由：与现有示例风格一致，降低误提交密钥的概率。
   - 做法：每个示例提供 `.env.example`；实际 `.env`、日志、容器数据、Python 虚拟环境均通过各目录 `.gitignore` 排除。根 README 提醒提交前执行 `git check-ignore`。
   - Platform 的模型提供方配置主要通过官方 Web UI / `.env` 完成，示例只给入口与字段说明，不硬编码任何密钥。

4. **风险提示放在 README 前部而非末尾**
   - Classic：先说明“不再受官方支持、仅限本地实验”，再给安装命令。
   - Platform：先说明“默认只绑定本机、注册默认开放、数据卷需保留”，再给启动命令；跨机器访问要求 HTTPS。

5. **验证以文档可操作性为主**
   - Platform：Docker 健康检查状态、页面可访问、示例 Agent 任务有输出。
   - Forge：CLI 启动成功、示例工具被调用、输出包含可识别文本。
   - Git：`git check-ignore -v` 命中敏感与生成文件，`git status --short` 中不出现它们。

## Risks / Trade-offs

- [Platform 资源占用较高，官方建议 8 GB 内存、约 25 GB 磁盘] → 在 README 前置条件中明确写出，并提供单容器而非 Compose 作为默认路径；Docker Desktop 需调整 VM 内存。
- [官方端口对 Compose 发布到所有网卡且注册默认开放] → 默认示例使用 `127.0.0.1:3000` 绑定；提示关闭注册或仅可信网络使用；跨机器使用 HTTPS。
- [Classic 已不受官方支持，存在已知安全问题] → 在示例标题下用醒目提示说明仅限本地学习；不提供生产/公网指引；生产用途导向 Platform。
- [官方文档可能随时间变化] → 所有框架细节链接到官方文档与官方仓库，示例只保留最小可验证命令；不复制大段官方内容。
- [两个示例技术栈差异大，维护成本增加] → 保持目录完全独立，不抽象共享运行时；根 README 只做索引，不合并配置说明。

## Migration Plan

不涉及数据迁移或兼容层。实施时按以下顺序落地：新增两个示例目录及各自 `.gitignore` / `.env.example` / `README.md` → 更新根 `README.md` 索引与运行说明 → 按上述验证策略检查。回滚时删除两个新目录并还原根 `README.md` 即可，不影响现有示例。
