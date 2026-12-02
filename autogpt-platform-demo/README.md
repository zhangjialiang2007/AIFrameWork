# AutoGPT Platform 自托管示例

本示例演示如何用官方 AutoGPT Platform 的单容器镜像在本地启动平台、接入模型网关并运行一个最小示例任务。官方文档以本页底部链接为准；本示例只保留可复现的最小命令。

## 安全边界（先读）

- 默认命令只绑定 `127.0.0.1:3000`，不要改成 `0.0.0.0` 或公网地址。
- 平台默认允许新用户注册。仅在可信的本机环境使用；如需关闭注册，按下方步骤重建容器并加入 `AUTH_ALLOW_NEW_ACCOUNTS=false`。
- 平台密钥、账户、Agent 与记忆保存在 `autogpt-data` 数据卷中。升级、备份或迁移时必须保留该卷，删除卷会导致数据不可恢复。
- 如确需跨机器访问，应使用 HTTPS，并同步调整 `AUTOGPT_PUBLIC_URL`；不要在公网直接暴露默认端口。
- 本示例不提供生产部署或高可用配置。

## 前置条件

- Docker Engine 或 Docker Desktop，并支持 Linux 容器（`amd64` / `arm64`）。
- 官方建议至少 8 GB 内存、约 25 GB 可用磁盘；Docker Desktop 需在 Settings → Resources 中调高 VM 内存。
- 单容器 Quick Setup 不需要 Git、Node.js 或 Docker Compose。

验证 Docker：

```powershell
docker -v
docker info
```

## 快速启动（官方单容器镜像）

在 PowerShell 中执行：

```powershell
docker run -d `
  --name autogpt `
  --restart unless-stopped `
  --shm-size 2g `
  --ulimit nofile=65536:65536 `
  --log-driver json-file `
  --log-opt max-size=50m `
  --log-opt max-file=5 `
  -p 127.0.0.1:3000:3000 `
  -e AUTOGPT_PUBLIC_URL=http://localhost:3000 `
  -v autogpt-data:/data `
  significantgravitas/autogpt:latest
```

命令要点：

- `-p 127.0.0.1:3000:3000`：只监听本机，避免公网暴露。
- `AUTOGPT_PUBLIC_URL=http://localhost:3000`：必须与浏览器访问地址完全一致。
- `-v autogpt-data:/data`：保存账户、Agent、记忆和平台生成的密钥。

若改用其他端口或公网地址，必须同时修改端口映射与 `AUTOGPT_PUBLIC_URL`，否则登录和跳转会失败。

## 健康检查与首次访问

1. 首次启动会执行数据库迁移，可能需要数分钟。等待健康检查变为 `healthy`：

   ```powershell
   docker inspect --format '{{.State.Health.Status}}' autogpt
   ```

2. 浏览器打开 `http://localhost:3000`，页面可访问即表示前端已启动。
3. 注册账号后，将首个账号提升为管理员：

   ```powershell
   docker exec autogpt autogpt-admin promote you@example.com
   ```

   退出并重新登录，使会话获得管理员角色。

4. 如需关闭注册，先移除旧容器再按上述命令重建，并额外加入：

   ```powershell
   -e AUTH_ALLOW_NEW_ACCOUNTS=false `
   ```

   移除容器时不要删除 `autogpt-data` 卷。

## 模型网关配置

本示例的模型密钥不写入仓库。本地配置见 `.env`（已被 Git 忽略），其中所有值均为占位符，请按实际网关填写。

- 单容器 Quick Setup：在 Web 界面的模型提供方 / 集成配置中填写网关地址、模型名和 API Key；具体字段以当前官方文档为准。
- Manual Setup：执行 `make init-env` 后编辑各目录生成的 `.env`，官方说明见底部链接。
- OpenAI 兼容网关或 Ollama 的当前配置入口见底部官方“Model Providers”与“Using Ollama”文档。

不要将真实密钥写进本目录任何已跟踪文件。

## 示例任务：用 Agent 总结一段文本

1. 登录后新建一个 Agent，给它一个明确目标，例如“把用户输入的文本总结成一句话”。
2. 执行以下任务：

   ```text
   请总结这段话，并只输出一句话：AutoGPT Platform 把 Web 前端、API、Worker 和数据库打包在同一个容器里，适合本地快速体验。
   ```

3. 验证点：平台展示 Agent 的执行步骤和最终输出；输出为一句话即表示模型调用与 Agent 执行链路可用。
4. 若失败：先检查模型提供方配置与 API Key，再执行 `docker logs autogpt` 查看容器日志；数据库迁移期间请等待健康检查变为 `healthy`。

## 故障排查

| 现象 | 处理 |
| --- | --- |
| 页面打不开 | 确认容器健康检查为 `healthy`，并确认访问地址与 `AUTOGPT_PUBLIC_URL` 一致 |
| 登录或跳转地址错误 | 端口或公网地址变更后同步修改 `AUTOGPT_PUBLIC_URL` |
| 模型调用失败 | 检查 Web 界面中的模型配置与密钥；查看 `docker logs autogpt` |
| 重启后数据丢失 | 确认一直使用同一个 `autogpt-data` 卷，未执行删除卷操作 |

## 可选：Manual Setup（源码 + Docker Compose）

适合需要修改平台源码或拆分服务容器的场景。官方路径要求：Git、Docker + Docker Compose、`make`、Python 3；前端镜像构建还需要更多内存。默认入门仍推荐上面的单容器路径。

完整步骤以官方文档为准：<https://docs.agpt.co/platform/getting-started/>

## 参考链接

- AutoGPT Platform 自托管文档：<https://docs.agpt.co/platform/getting-started/>
- 模型提供方配置：见上面文档中的 Model Providers 章节
- 使用 Ollama：<https://docs.agpt.co/platform/ollama/>
