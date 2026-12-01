// 前端逻辑：会话列表 / 聊天流式渲染 / 消息观测
const $ = (selector) => document.querySelector(selector);

const state = {
  sessions: [],
  current: null, // { id, title, messages, ... }
  streaming: null,
  sending: false,
  error: null,
};

// ---------- 工具函数 ----------
async function api(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `请求失败：HTTP ${response.status}`);
  }
  return response.json();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatTime(timestamp) {
  if (!timestamp) return "-";
  return new Date(timestamp).toLocaleTimeString("zh-CN", { hour12: false });
}

// 从 string 或内容数组中提取纯文本
function extractText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .filter((part) => part && part.type === "text")
    .map((part) => part.text ?? "")
    .join("");
}

// ---------- 会话列表 ----------
async function refreshSessions() {
  state.sessions = await api("/api/sessions");
  renderSessionList();
}

async function openSession(id) {
  state.current = await api(`/api/sessions/${encodeURIComponent(id)}`);
  state.streaming = null;
  state.error = null;
  render();
}

async function createSession() {
  const record = await api("/api/sessions", { method: "POST" });
  await refreshSessions();
  await openSession(record.id);
}

async function deleteSession(id) {
  if (!window.confirm("确定删除该会话？")) return;
  await api(`/api/sessions/${encodeURIComponent(id)}`, { method: "DELETE" });
  await refreshSessions();
  if (state.current?.id === id) {
    state.current = null;
    state.streaming = null;
    if (state.sessions[0]) await openSession(state.sessions[0].id);
    else await createSession();
  } else {
    render();
  }
}

function renderSessionList() {
  const list = $("#session-list");
  list.innerHTML = "";
  if (state.sessions.length === 0) {
    list.innerHTML = `<li class="muted" style="padding:12px;font-size:13px">暂无会话</li>`;
    return;
  }
  for (const session of state.sessions) {
    const item = document.createElement("li");
    item.className = "session-item" + (state.current?.id === session.id ? " active" : "");
    item.innerHTML = `
      <button class="session-open" type="button">
        <span class="session-title">${escapeHtml(session.title)}</span>
        <span class="session-meta">${session.messageCount} 条 · ${formatTime(session.updatedAt)}</span>
      </button>
      <button class="session-del" type="button" title="删除会话">×</button>`;
    item.querySelector(".session-open").addEventListener("click", () => openSession(session.id));
    item.querySelector(".session-del").addEventListener("click", (event) => {
      event.stopPropagation();
      deleteSession(session.id);
    });
    list.append(item);
  }
}

// ---------- 聊天区 ----------
// 渲染 assistant 的 content 数组：思考 / 正文 / 工具调用
function renderAssistantContent(content) {
  if (!Array.isArray(content) || content.length === 0) {
    return `<span class="muted">（空消息）</span>`;
  }
  const html = [];
  for (const part of content) {
    if (part.type === "text" && part.text) {
      html.push(`<div class="text">${escapeHtml(part.text)}</div>`);
    } else if (part.type === "thinking" && part.thinking) {
      html.push(`<div class="thinking"><span class="tag">思考</span>${escapeHtml(part.thinking)}</div>`);
    } else if (part.type === "toolCall") {
      html.push(
        `<div class="toolcall"><span class="tag">调用 ${escapeHtml(part.name)}</span>` +
          `<pre>${escapeHtml(JSON.stringify(part.arguments ?? {}, null, 2))}</pre></div>`,
      );
    }
  }
  return html.join("") || `<span class="muted">（空消息）</span>`;
}

function renderChatMessage(message, streaming = false) {
  const wrapper = document.createElement("div");
  const role = message.role === "toolResult" ? "tool" : message.role;
  wrapper.className = `msg ${role}`;

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (streaming) bubble.classList.add("streaming");

  if (message.role === "user") {
    bubble.innerHTML = escapeHtml(extractText(message.content));
  } else if (message.role === "assistant") {
    bubble.innerHTML = renderAssistantContent(message.content);
  } else if (message.role === "toolResult") {
    bubble.innerHTML =
      `<div class="tool-result-head">工具结果 · ${escapeHtml(message.toolName ?? "")}` +
      `${message.isError ? ' <span class="err">失败</span>' : ""}</div>` +
      `<div>${escapeHtml(extractText(message.content))}</div>`;
  } else {
    bubble.innerHTML = escapeHtml(extractText(message.content));
  }

  wrapper.append(bubble);
  return wrapper;
}

function renderChat() {
  const box = $("#messages");
  box.innerHTML = "";
  const messages = state.current?.messages ?? [];

  for (const message of messages) {
    if (message.role === "system") continue; // 系统消息只在右侧观测面板显示
    box.append(renderChatMessage(message));
  }

  if (state.streaming) box.append(renderChatMessage(state.streaming, true));

  if (state.sending && !state.streaming) {
    const indicator = document.createElement("div");
    indicator.className = "msg assistant";
    indicator.innerHTML = `<div class="bubble typing"><span></span><span></span><span></span></div>`;
    box.append(indicator);
  }

  if (state.error) {
    const errorBox = document.createElement("div");
    errorBox.className = "msg assistant error";
    errorBox.innerHTML = `<div class="bubble">${escapeHtml(state.error)}</div>`;
    box.append(errorBox);
  }

  if (messages.length === 0 && !state.streaming && !state.sending && !state.error) {
    box.innerHTML = `<div class="empty">发送一条消息开始测试，例如：请调用 echo 工具，内容是 hello</div>`;
  }

  box.scrollTop = box.scrollHeight;
}

// ---------- 观测面板 ----------
function inspectorSummary(message) {
  if (message.role === "system") {
    const text = typeof message.content === "string" ? message.content : extractText(message.content);
    return `<div class="text">${escapeHtml(text)}</div>`;
  }
  if (message.role === "user") {
    return `<div class="text">${escapeHtml(extractText(message.content))}</div>`;
  }
  if (message.role === "assistant") {
    return renderAssistantContent(message.content);
  }
  if (message.role === "toolResult") {
    return (
      `<div class="text"><b>${escapeHtml(message.toolName ?? "")}</b>` +
      `${message.isError ? ' <span class="err">失败</span>' : ""}<br/>` +
      `${escapeHtml(extractText(message.content))}</div>`
    );
  }
  return `<div class="muted">${escapeHtml(JSON.stringify(message))}</div>`;
}

function renderInspector() {
  const box = $("#inspector-body");
  const messages = state.current?.messages ?? [];
  $("#message-count").textContent = messages.length ? `${messages.length} 条` : "";

  if (messages.length === 0) {
    box.innerHTML = `<div class="empty">暂无消息</div>`;
    return;
  }

  box.innerHTML = "";
  messages.forEach((message, index) => {
    const card = document.createElement("div");
    card.className = "inspect-card";
    card.innerHTML = `
      <div class="inspect-head">
        <span class="role role-${escapeHtml(message.role)}">${escapeHtml(message.role)}</span>
        <span class="muted">#${index + 1} · ${formatTime(message.timestamp)}</span>
      </div>
      <div class="inspect-summary">${inspectorSummary(message)}</div>
      <details><summary>原始 JSON</summary><pre>${escapeHtml(JSON.stringify(message, null, 2))}</pre></details>`;
    box.append(card);
  });
}

// ---------- 统一渲染 ----------
function render() {
  renderSessionList();
  renderChat();
  renderInspector();
  $("#session-title").textContent = state.current?.title ?? "未选择会话";
  $("#send-btn").disabled = state.sending || !state.current;
}

// ---------- SSE 流式接收 ----------
function handleSseEvent(chunk) {
  let eventName = "message";
  const dataLines = [];
  for (const line of chunk.split("\n")) {
    if (line.startsWith("event:")) eventName = line.slice(6).trim();
    else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
  }
  if (dataLines.length === 0) return;

  const payload = JSON.parse(dataLines.join("\n"));
  if (!state.current) return;

  if (eventName === "snapshot") {
    state.current.messages = payload.messages;
    state.streaming = payload.streaming;
  } else if (eventName === "done") {
    state.current.messages = payload.messages;
    state.current.title = payload.title;
    state.streaming = null;
    state.error = null;
  } else if (eventName === "error") {
    if (payload.messages) state.current.messages = payload.messages;
    state.streaming = null;
    state.error = payload.message;
  }
  render();
}

async function streamChat(sessionId, text) {
  const response = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: text }),
  });
  if (!response.ok || !response.body) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `请求失败：HTTP ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index;
    while ((index = buffer.indexOf("\n\n")) >= 0) {
      handleSseEvent(buffer.slice(0, index));
      buffer = buffer.slice(index + 2);
    }
  }
}

async function sendMessage(text) {
  if (!state.current || state.sending) return;
  state.sending = true;
  state.error = null;
  render();
  try {
    await streamChat(state.current.id, text);
  } catch (error) {
    state.error = error.message;
  } finally {
    state.sending = false;
    state.streaming = null;
    render();
    refreshSessions().catch(() => {});
  }
}

// ---------- 事件绑定与初始化 ----------
$("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#chat-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  sendMessage(text);
});

$("#chat-input").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    $("#chat-form").requestSubmit();
  }
});

$("#new-session").addEventListener("click", () => {
  createSession().catch((error) => {
    state.error = error.message;
    render();
  });
});

async function init() {
  try {
    const meta = await api("/api/meta");
    $("#model-badge").textContent = meta.model;
  } catch {
    // 元信息失败不影响主流程
  }
  await refreshSessions();
  if (state.sessions[0]) await openSession(state.sessions[0].id);
  else await createSession();
}

init().catch((error) => {
  state.error = error.message;
  render();
});
