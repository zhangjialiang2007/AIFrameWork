"""AutoGen 0.4 最小团队示例：模型客户端 + echo 工具 + 显式终止条件。"""

import asyncio
import os

from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.conditions import MaxMessageTermination, TextMentionTermination
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_ext.models.openai import OpenAIChatCompletionClient
from dotenv import load_dotenv


async def echo(text: str) -> str:
    """回显传入文本，作为可观察的工具调用结果。"""
    return f"echo: {text}"


def load_model_client() -> OpenAIChatCompletionClient:
    """从本地 .env 读取网关配置并构造模型客户端。"""
    load_dotenv()
    base_url = os.getenv("OPENAI_BASE_URL")
    api_key = os.getenv("OPENAI_API_KEY")
    model = os.getenv("OPENAI_MODEL")
    missing = [
        name
        for name, value in (
            ("OPENAI_BASE_URL", base_url),
            ("OPENAI_API_KEY", api_key),
            ("OPENAI_MODEL", model),
        )
        if not value
    ]
    if missing:
        raise RuntimeError(f"缺少环境变量：{', '.join(missing)}，请检查 .env")

    return OpenAIChatCompletionClient(
        model=model,
        base_url=base_url,
        api_key=api_key,
        # 第三方网关的模型名不在官方清单中，需显式声明工具调用能力。
        model_info={
            "family": "unknown",
            "function_calling": True,
            "json_output": True,
            "vision": False,
            "structured_output": True,
        },
    )


async def main() -> None:
    model_client = load_model_client()
    assistant = AssistantAgent(
        name="assistant",
        model_client=model_client,
        tools=[echo],
        system_message=(
            "你是一个演示助手。当用户要求回显文本时必须调用 echo 工具；"
            "任务完成后输出 TERMINATE 结束会话。"
        ),
        reflect_on_tool_use=True,
    )
    termination = MaxMessageTermination(max_messages=10) | TextMentionTermination("TERMINATE")
    team = RoundRobinGroupChat([assistant], termination_condition=termination)

    result = await team.run(task="请调用 echo 工具，内容是：hello autogen 0.4")
    print(result)


if __name__ == "__main__":
    asyncio.run(main())
