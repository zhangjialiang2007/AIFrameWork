// 共享模块：模型 Provider、echo 工具、Agent 工厂（CLI 与 Web 服务复用）
import "dotenv/config";
import { Agent } from "@earendil-works/pi-agent-core";
import type { AgentMessage, AgentTool } from "@earendil-works/pi-agent-core";
import { createModels, createProvider, envApiKeyAuth } from "@earendil-works/pi-ai";
import type { Model } from "@earendil-works/pi-ai";
import { openAICompletionsApi } from "@earendil-works/pi-ai/api/openai-completions.lazy";
import { obj, str } from "@earendil-works/pi-schema";

// ========== 1. 模型定义（地址 / 模型 / 密钥全部来自 .env） ==========
const baseUrl = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";
const modelId = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

// 用 Chat Completions 协议描述模型，兼容官方及各类第三方网关（DeepSeek / Ollama / OneAPI 等）；
// 自建模型对象不依赖 pi-ai 内置目录，所以 .env 里的模型名可任意指定
export const model: Model<"openai-completions"> = {
  id: modelId,
  name: modelId,
  api: "openai-completions",
  provider: "compatible",
  baseUrl,
  input: ["text"],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  reasoning: false,
  contextWindow: 128000,
  maxTokens: 8192,
};

// 注册通用 provider：密钥从 OPENAI_API_KEY 读取，请求发往 {baseUrl}/chat/completions
const models = createModels();
models.setProvider(
  createProvider({
    id: "compatible",
    name: "OpenAI Compatible",
    baseUrl,
    auth: { apiKey: envApiKeyAuth("API key", ["OPENAI_API_KEY"]) },
    models: [model],
    api: openAICompletionsApi(),
  }),
);

// ========== 2. 系统提示词与 echo 工具 ==========
export const SYSTEM_PROMPT = `你是一个测试助手。
你只有一个工具：echo。
当用户让你调用echo的时候，调用这个工具，不要编造别的工具。
拿到工具返回结果之后，整理回答给用户。`;

// 参数用 pi-schema 构建，类型会自动推断供 execute 使用
const echoParameters = obj({
  content: str({ description: "要回显的文本内容" }),
});

export const echoTool: AgentTool<typeof echoParameters> = {
  name: "echo",
  label: "Echo",
  description: "把输入的文本原样返回，用于测试工具调用链路",
  parameters: echoParameters,
  execute: async (_toolCallId, params) => ({
    content: [{ type: "text", text: `【echo工具返回】收到内容：${params.content}` }],
    details: {},
  }),
};

// ========== 3. Agent 工厂 ==========
// 传入历史消息即可恢复会话；历史以 system 消息开头时，框架不会再重复追加系统提示
export function createAgent(messages?: AgentMessage[]): Agent {
  return new Agent({
    initialState: {
      systemPrompt: SYSTEM_PROMPT,
      model,
      tools: [echoTool],
      ...(messages && messages.length > 0 ? { messages } : {}),
    },
    // streamFn 使用 models.streamSimple，密钥由 OPENAI_API_KEY 环境变量自动解析
    streamFn: models.streamSimple.bind(models),
  });
}
