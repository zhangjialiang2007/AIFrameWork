# Spec Delta

## Purpose

为仓库提供 AutoGen 0.2 版最小双 Agent 示例，使学习者能在本地验证旧版 API 下的模型接入、工具注册与结果回填链路，并与 0.4 版示例形成清晰对照。

## ADDED Requirements

### Requirement: 示例入口可发现

仓库根目录的 `README.md` SHALL 列出 `autogen-0.2-demo`，并说明其对应 AutoGen 0.2 旧版 API；该示例目录 SHALL 提供自包含说明，使读者无需阅读其他示例即可完成环境准备与运行。

#### Scenario: 从根 README 定位示例

- **WHEN** 用户在根 `README.md` 中查找 AutoGen 示例
- **THEN** 能看到 `autogen-0.2-demo` 条目、其版本说明以及进入目录后的运行入口

### Requirement: 依赖版本固定且与新版隔离

示例 SHALL 通过自身依赖清单把 AutoGen 固定为 0.2 系列，并在说明中明确该目录不得与 0.4 版依赖混装于同一环境。

#### Scenario: 准备隔离的运行环境

- **WHEN** 用户按说明创建该示例的独立环境并安装依赖
- **THEN** 安装结果只解析到 0.2 系列 AutoGen，且不会引入 0.4 版分层包

#### Scenario: 误用新版依赖时定位问题

- **WHEN** 用户在同一环境混装两代依赖导致示例无法启动
- **THEN** 说明中给出版本冲突的排查指引，要求为两个示例分别建环境

### Requirement: 模型接入经本地配置且密钥不入库

示例 SHALL 从本地环境变量读取 OpenAI 兼容网关地址、密钥与模型名；仓库内文件 SHALL 不含真实密钥。

#### Scenario: 使用模板配置网关

- **WHEN** 用户编辑本地 `.env` 并填入本地网关信息
- **THEN** 示例读取到该配置并向指定网关发起模型请求，且真实 `.env` 不进入 Git 待提交清单

#### Scenario: 网关不可用时定位问题

- **WHEN** 模型请求因地址、密钥或模型名错误而失败
- **THEN** 输出给出可识别的错误信息，说明中提供检查 `.env` 三项配置的指引

### Requirement: 最小会话与工具可运行

示例 SHALL 提供一个可运行的双 Agent 会话与至少一个可观察的示例工具，并给出终止条件、示例任务与预期输出判断方式。

#### Scenario: 运行示例任务

- **WHEN** 用户按文档运行示例并提交示例任务
- **THEN** 会话调用示例工具并产生可观察的文本结果，用户能据此确认模型请求、工具执行与结果回填链路正常

#### Scenario: 会话无法自动结束

- **WHEN** 模型未按预期终止会话
- **THEN** 示例依赖说明中给出的终止条件结束运行，且输出中能看到结束原因

### Requirement: 配置模板安全

示例 SHALL 提供仅含占位值的本地 `.env`，忽略规则 SHALL 覆盖 `.env`、Python 缓存、虚拟环境与日志。

#### Scenario: 提交前检查

- **WHEN** 用户执行 `git check-ignore -v` 与 `git status --short`
- **THEN** 真实 `.env` 与运行产物被忽略规则命中，且不出现在待提交清单中

### Requirement: 旧版定位明确

示例说明 SHALL 标注 0.2 属于旧版 API，并指向官方迁移文档；SHALL 不把 0.2 描述为当前推荐架构。

#### Scenario: 读者选择版本

- **WHEN** 读者对比两个 AutoGen 示例以决定采用哪一代 API
- **THEN** 能从 0.2 示例说明中确认其旧版定位，并通过官方文档链接了解与 0.4 的差异
