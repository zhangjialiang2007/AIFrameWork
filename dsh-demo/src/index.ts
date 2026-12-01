import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import path from 'node:path'
import { config } from 'dotenv'

// 显式从项目根目录读取 .env，避免从其他目录启动时读不到配置
const projectRoot = path.resolve(__dirname, '..')
config({ path: path.join(projectRoot, '.env'), quiet: true })

const DEFAULT_TASK = '请读取当前目录的 package.json，并告诉我 name 和 version。'

// headless --json 输出的事件字段（只声明本 demo 会用到的部分）
interface DshEvent {
  type: string
  sessionId?: string
  text?: string
  tool?: string
  input?: unknown
  status?: string
  result?: string
  message?: string
}

// 控制台输出过长时截断，避免工具结果刷屏
function truncate(value: unknown, max = 800): string {
  const text = typeof value === 'string'
    ? value
    : value === undefined || value === null
      ? ''
      : JSON.stringify(value) ?? String(value)
  return text.length > max ? `${text.slice(0, max)}…（已截断）` : text
}

async function main() {
  const task = process.argv.slice(2).join(' ').trim() || DEFAULT_TASK
  console.log(`任务：${task}\n`)

  // 通过官方 CLI 的 headless profile 运行，dsh.patch.yml 负责接入 .env 中的模型网关
  const dshArgs = [
    '--profile', 'headless',
    '--patch', 'dsh.patch.yml',
    '--approval-policy', 'never',
    '--json',
    '-'
  ]
  console.log('DSH 模式：headless（官方 @deepseek-ai/dsh CLI）')
  console.log(`DSH 命令：${['dsh', ...dshArgs].join(' ')}\n`)

  // Windows 上 dsh 是 .cmd 脚本，必须通过 shell 启动；参数均为固定值，无注入风险
  const child = process.platform === 'win32'
    ? spawn(['dsh', ...dshArgs].join(' '), {
        cwd: projectRoot,
        env: process.env,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true
      })
    : spawn('dsh', dshArgs, {
        cwd: projectRoot,
        env: process.env,
        stdio: ['pipe', 'pipe', 'pipe']
      })

  // 任务通过 stdin 传入，避免命令行参数中的空格/引号转义问题
  child.stdin.end(`${task}\n`)

  let finalText = ''
  let reportedError = false

  // 逐行解析 headless 的 NDJSON 事件流
  const lines = createInterface({ input: child.stdout })
  lines.on('line', (line) => {
    if (!line.trim()) return

    let event: DshEvent
    try {
      event = JSON.parse(line) as DshEvent
    } catch {
      console.log(line)
      return
    }

    switch (event.type) {
      case 'session':
        console.log(`会话：${event.sessionId}`)
        break
      case 'tool_call':
        console.log(`工具调用：${event.tool} ${truncate(event.input, 300)}`)
        break
      case 'tool_result':
        console.log(`工具结果（${event.status}）：${truncate(event.result)}`)
        break
      case 'final':
        finalText = event.text ?? ''
        break
      case 'error':
        reportedError = true
        console.error(`错误：${event.message}`)
        break
      default:
        break
    }
  })

  child.stderr.pipe(process.stderr)

  child.on('error', (error) => {
    reportedError = true
    console.error(`无法启动 dsh，请确认已全局安装 @deepseek-ai/dsh：${error.message}`)
  })

  const exitCode = await new Promise<number>((resolve) => {
    child.on('close', (code) => resolve(code ?? 1))
  })

  if (exitCode !== 0 || reportedError) {
    process.exitCode = exitCode || 1
    return
  }

  console.log(`\n最终回答：\n${finalText}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
