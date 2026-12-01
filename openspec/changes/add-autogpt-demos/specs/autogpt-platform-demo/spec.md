# Spec Delta

## Purpose

为仓库提供可直接照做的 AutoGPT Platform 自托管示例，使学习者能在本地用 Docker 启动官方平台、接入模型网关并验证一个示例任务，同时清楚了解默认安全边界。

## ADDED Requirements

### Requirement: 示例入口可发现

仓库根目录的 `README.md` SHALL 列出 `autogpt-platform-demo`，并说明其对应的框架形态、前置条件和运行入口；该示例目录 SHALL 提供自包含说明，使读者无需阅读其他示例即可完成启动。

#### Scenario: 从根 README 定位示例

- **WHEN** 用户在根 `README.md` 的项目一览中查找 AutoGPT 示例
- **THEN** 能看到 `autogpt-platform-demo` 条目、其基于 AutoGPT Platform 的说明以及进入目录后的入口命令

### Requirement: 快速启动说明基于官方单容器路径

示例说明 SHALL 以官方推荐的 `significantgravitas/autogpt` 单容器镜像为默认启动方式，并明确给出 Docker 前置条件、端口绑定、数据卷、健康检查与首次访问地址；Windows 用户 SHALL 能找到与 PowerShell 兼容的命令形式。

#### Scenario: 按说明完成首次启动

- **WHEN** 用户已安装 Docker 并按示例命令启动平台
- **THEN** 平台只在本机 `127.0.0.1:3000` 可访问，容器健康检查最终达到 `healthy`，且用户能在浏览器打开 `http://localhost:3000`

#### Scenario: 修改访问地址时保持一致

- **WHEN** 用户把平台端口或公网地址改成与默认 `http://localhost:3000` 不同
- **THEN** 说明中明确要求同步修改 `AUTOGPT_PUBLIC_URL`，避免登录与跳转地址不一致

### Requirement: 模型网关配置可复现且不泄露密钥

示例 SHALL 提供不含真实值的配置模板，说明模型提供方与 API Key 的配置位置；提交到 Git 的内容 SHALL 不包含任何真实密钥，且忽略规则 SHALL 覆盖本地环境变量文件、日志与运行时数据。

#### Scenario: 配置自定义模型网关

- **WHEN** 用户希望把 Platform 接入 OpenAI 兼容网关或本地 Ollama
- **THEN** 示例中能找到官方配置入口说明以及需要填写的地址、模型名和密钥字段，且模板中这些字段均为占位值

#### Scenario: 提交前检查敏感文件

- **WHEN** 用户执行 Git 忽略规则检查
- **THEN** 本地 `.env`、日志、容器数据目录和 Playwright 等临时产物均不会出现在待提交清单中

### Requirement: 提供可验证的示例任务

示例 SHALL 至少提供一个明确的示例任务，并给出从创建 Agent 到观察结果的验证步骤，使学习者能确认平台、模型与 Agent 执行链路均可用。

#### Scenario: 运行示例任务

- **WHEN** 用户在平台中按示例创建一个 Agent 并执行文档给出的任务
- **THEN** 平台展示可观察的执行结果，用户能据此判断模型调用与 Agent 执行成功；若失败，说明中给出检查模型配置与容器日志的指引

### Requirement: 安全边界明确

示例 SHALL 默认采用仅本机访问的配置，并提示注册默认开放、平台密钥保存于数据卷、升级与备份时需保留数据卷等风险；示例 SHALL 不提供将服务直接暴露到公网的默认命令。

#### Scenario: 读者评估安全风险

- **WHEN** 读者阅读示例说明中的安全章节
- **THEN** 能明确知道默认只绑定本机、注册默认开放的处理方式、数据卷不可随意删除，以及跨机器访问时应使用 HTTPS 的约束

### Requirement: 可选路径指向官方文档

示例 SHALL 说明 Manual Setup 的适用场景并指向官方文档入口，但不要求本地示例默认执行源码构建流程。

#### Scenario: 用户需要开发或拆分服务

- **WHEN** 用户希望修改平台源码或拆分各服务容器
- **THEN** 示例说明能引导其使用官方 Manual Setup 文档，并说明该路径需要 Git、Docker Compose、make 与 Python 3
