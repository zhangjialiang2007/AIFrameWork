// CLI 演示入口：复用 agent.ts 中的模型与工具配置
import "dotenv/config";
import { createAgent } from "./agent.js";

// ========== 主交互入口 ==========
async function main() {
  const agent = createAgent();
  const userPrompt = "请调用echo工具，内容是：hello pi agent";
  console.log("用户提问：", userPrompt);

  // prompt 内部自动完成：LLM 推理 → 解析 tool_call → 执行工具 → 回填 → 循环
  await agent.prompt(userPrompt);

  // 请求失败时框架不抛异常，只把错误写进消息，这里显式抛出便于定位（如 401 令牌无效）
  const failed = agent.state.messages.find(
    (m) => m.role === "assistant" && (m as { stopReason?: string }).stopReason === "error",
  ) as { errorMessage?: string } | undefined;
  if (failed) {
    throw new Error(`模型调用失败：${failed.errorMessage ?? "未知错误"}`);
  }

  // 从会话历史里取最后一条 assistant 消息的文本作为最终回答
  const finalMessage = [...agent.state.messages].reverse().find((m) => m.role === "assistant") as
    | { content: Array<{ type: string; text?: string }> }
    | undefined;

  const answer =
    finalMessage?.content
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "")
      .join("") ?? "(无文本回答)";

  console.log("\nAgent最终回答：");
  console.log(answer);
  console.log("\n完整会话消息历史：", JSON.stringify(agent.state.messages, null, 2));
}

main().catch(console.error);
