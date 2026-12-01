// Web 测试服务：聊天页面 + 会话管理 + 消息观测（SSE 实时推送）
import "dotenv/config";
import express from "express";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createAgent, model } from "./agent.js";
import type { Agent, AgentMessage } from "@earendil-works/pi-agent-core";

const PORT = Number(process.env.PORT ?? 3100);
const SESSION_DIR = path.resolve(process.cwd(), "data/sessions");

// ---------- 会话存储：内存 Map + 每会话一个 JSON 文件（重启后仍可恢复） ----------
interface SessionRecord {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: AgentMessage[];
}

const sessions = new Map<string, SessionRecord>();
// 每个会话复用一个 Agent，避免每次请求重复构造
const agents = new Map<string, Agent>();

async function loadSessions() {
  await fs.mkdir(SESSION_DIR, { recursive: true });
  const files = (await fs.readdir(SESSION_DIR)).filter((file) => file.endsWith(".json"));
  for (const file of files) {
    try {
      const raw = await fs.readFile(path.join(SESSION_DIR, file), "utf8");
      const record = JSON.parse(raw) as SessionRecord;
      sessions.set(record.id, record);
    } catch {
      // 单个文件损坏不影响整体启动
    }
  }
}

async function saveSession(record: SessionRecord) {
  const file = path.join(SESSION_DIR, `${record.id}.json`);
  await fs.writeFile(file, JSON.stringify(record, null, 2), "utf8");
}

// 从磁盘恢复的会话：用历史消息重建 Agent；内存中已有则直接复用
function getAgent(record: SessionRecord): Agent {
  let agent = agents.get(record.id);
  if (!agent) {
    agent = createAgent(record.messages.length > 0 ? record.messages : undefined);
    agents.set(record.id, agent);
  }
  return agent;
}

// 用首条用户消息生成会话标题
function titleFromText(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 20 ? `${clean.slice(0, 20)}…` : clean || "新会话";
}

const app = express();
app.use(express.json());
app.use(express.static(path.resolve(process.cwd(), "public")));

// 当前会话使用的模型，供页面展示
app.get("/api/meta", (_req, res) => {
  res.json({ model: model.id, provider: model.provider, baseUrl: model.baseUrl });
});

// 会话列表（按最近更新时间倒序）
app.get("/api/sessions", (_req, res) => {
  const list = [...sessions.values()]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map(({ id, title, createdAt, updatedAt, messages }) => ({
      id,
      title,
      createdAt,
      updatedAt,
      messageCount: messages.length,
    }));
  res.json(list);
});

// 新建空会话
app.post("/api/sessions", async (_req, res) => {
  const now = Date.now();
  const record: SessionRecord = {
    id: randomUUID(),
    title: "新会话",
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
  sessions.set(record.id, record);
  await saveSession(record);
  res.json(record);
});

// 会话详情：完整消息（含 system / assistant / user / toolResult），用于观测面板
app.get("/api/sessions/:id", (req, res) => {
  const record = sessions.get(req.params.id);
  if (!record) {
    res.status(404).json({ error: "会话不存在" });
    return;
  }
  res.json(record);
});

// 删除会话
app.delete("/api/sessions/:id", async (req, res) => {
  const record = sessions.get(req.params.id);
  if (!record) {
    res.status(404).json({ error: "会话不存在" });
    return;
  }
  sessions.delete(record.id);
  agents.delete(record.id);
  await fs.rm(path.join(SESSION_DIR, `${record.id}.json`), { force: true });
  res.json({ ok: true });
});

// 发送消息：SSE 推送 Agent 运行快照，前端据此渲染流式输出与消息观测
app.post("/api/sessions/:id/chat", async (req, res) => {
  const record = sessions.get(req.params.id);
  if (!record) {
    res.status(404).json({ error: "会话不存在" });
    return;
  }

  const text = String((req.body as { message?: string })?.message ?? "").trim();
  if (!text) {
    res.status(400).json({ error: "消息不能为空" });
    return;
  }

  const agent = getAgent(record);
  if (agent.state.isStreaming) {
    res.status(409).json({ error: "上一条消息仍在处理中" });
    return;
  }

  // 首条消息用于命名会话
  if (record.title === "新会话") record.title = titleFromText(text);

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const send = (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  // 骨架：消息与当前流式片段。token 级事件很密集，统一节流成快照推给前端
  let timer: NodeJS.Timeout | undefined;
  const pushSnapshot = () => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = undefined;
      send("snapshot", {
        messages: agent.state.messages,
        streaming: agent.state.streamingMessage ?? null,
        isStreaming: agent.state.isStreaming,
      });
    }, 60);
  };

  // Agent 的每个生命周期事件都触发一次快照刷新，前后端无需各自维护增量状态
  const unsubscribe = agent.subscribe(() => pushSnapshot());

  try {
    await agent.prompt(text);

    // 失败时框架不抛异常，只把错误写进最后一条 assistant 消息
    const failed = [...agent.state.messages].reverse().find(
      (m) => m.role === "assistant" && (m as { stopReason?: string }).stopReason === "error",
    ) as { errorMessage?: string } | undefined;

    record.messages = agent.state.messages;
    record.updatedAt = Date.now();
    await saveSession(record);

    if (failed) {
      send("error", { message: failed.errorMessage ?? "模型调用失败", messages: record.messages });
    } else {
      send("done", { messages: record.messages, title: record.title });
    }
  } catch (error) {
    send("error", { message: error instanceof Error ? error.message : String(error) });
  } finally {
    if (timer) clearTimeout(timer);
    unsubscribe();
    res.end();
  }
});

await loadSessions();
app.listen(PORT, () => {
  console.log(`测试页面已启动：http://localhost:${PORT}`);
});
