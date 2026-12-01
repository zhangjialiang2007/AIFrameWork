# Spec Delta

## Purpose

为仓库提供 AutoGPT Classic/Forge 的最小自定义 Agent 示例，使学习者能在本地理解 Forge 的 Agent 组成方式、工具调用与 CLI 运行流程，并清楚识别 Classic 已不受官方支持带来的风险。

## ADDED Requirements

### Requirement: 示例入口可发现

仓库根目录的 `README.md` SHALL 列出 `autogpt-forge-demo`，并说明其基于 AutoGPT Classic/Forge；该示例目录 SHALL 提供自包含说明，使读者无需阅读其他示例即可完成环境准备与运行。

#### Scenario: 从根 README 定位示例

- **WHEN** 用户在根 `README.md` 中查找 AutoGPT 示例
- **THEN** 能看到 `autogpt-forge-demo` 条目、其 Python/Forge 形态说明以及进入目录后的运行入口

### Requirement: 环境前置条件与上游边界明确

示例说明 SHALL 明确 Python 3.12+、Poetry 依赖安装方式，并基于官方 Classic/Forge 结构组织自有代码；示例 SHALL 不复制或修改 AutoGPT 上游源码，且 SHALL 指向官方文档作为权威补充。

#### Scenario: 准备运行环境

- **WHEN** 用户按照示例说明准备环境
- **THEN** 能确认本机 Python 与 Poetry 版本满足要求，并知道需要从官方仓库获取 Classic 代码、只在示例目录维护本仓库自有代码

#### Scenario: 遇到框架内部问题

- **WHEN** 用户需要查询 Forge 组件或 CLI 的官方定义
- **THEN** 示例说明中给出 AutoGPT Classic/Forge 官方文档与官方仓库入口，而不是要求用户猜测实现细节

### Requirement: 自定义 Agent 与工具可运行

示例 SHALL 提供至少一个最小自定义 Agent 结构、一个可观察的自定义工具或组件，以及一个示例任务；说明 SHALL 给出使用官方 CLI 启动该 Agent 的命令与预期输出判断方式。

#### Scenario: 运行示例任务

- **WHEN** 用户在示例环境中按文档启动 Agent 并提交示例任务
- **THEN** Agent 调用示例工具并产生可观察的文本结果，用户能据此确认模型推理、工具执行与结果回填链路正常

#### Scenario: 模型调用失败时定位问题

- **WHEN** 示例任务因密钥无效、地址错误或模型名不存在而失败
- **THEN** 说明中给出检查 `.env` 配置、查看 CLI 错误输出与核对官方模型配置文档的指引

### Requirement: 配置模板安全

示例 SHALL 提供不含真实值的 `.env.example`，覆盖 `OPENAI_API_KEY` 以及可选 LLM / 搜索服务配置；忽略规则 SHALL 覆盖真实 `.env`、Python 缓存、虚拟环境、日志和运行时产物。

#### Scenario: 使用模板配置密钥

- **WHEN** 用户复制 `.env.example` 为 `.env` 并填写本地密钥
- **THEN** 模板字段与官方 Classic 配置一致，且真实 `.env` 不会进入 Git 待提交清单

### Requirement: Classic 风险提示不可省略

示例说明 SHALL 在显眼位置标注 AutoGPT Classic 已不再受官方支持、依赖不再更新且存在已知安全风险；示例 SHALL 只面向本地学习与实验，不提供生产部署或公网暴露指引。

#### Scenario: 读者判断适用场景

- **WHEN** 读者准备使用该示例
- **THEN** 在入口说明中先看到 Classic 不受支持与仅限本地实验的警告，并理解生产用途应选择 AutoGPT Platform 或其他受支持框架
