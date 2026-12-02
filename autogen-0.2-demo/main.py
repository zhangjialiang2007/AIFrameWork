"""AutoGen 0.2 最小双 Agent 示例：助手 + 用户代理，调用 echo 工具。"""

import os

import autogen
from dotenv import load_dotenv


def echo(text: str) -> str:
    """回显传入文本，作为可观察的工具调用结果。"""
    return f"echo: {text}"


def load_llm_config() -> dict:
    """从本地 .env 读取 OpenAI 兼容网关配置；缺失时给出明确错误。"""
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

    return {
        "config_list": [{"model": model, "base_url": base_url, "api_key": api_key}],
        "timeout": 120,
    }


def main() -> None:
    llm_config = load_llm_config()

    assistant = autogen.AssistantAgent(
        name="assistant",
        llm_config=llm_config,
        system_message=(
            "你是一个演示助手。当用户要求回显文本时必须调用 echo 工具；"
            "任务完成后输出 TERMINATE 结束会话。"
        ),
    )
    user_proxy = autogen.UserProxyAgent(
        name="user_proxy",
        human_input_mode="NEVER",
        max_consecutive_auto_reply=3,
        code_execution_config=False,
        is_termination_msg=lambda msg: "TERMINATE" in (msg.get("content") or ""),
    )

    # 同一函数分别向模型声明与向用户代理注册执行。
    assistant.register_for_llm(name="echo", description="回显输入文本")(echo)
    user_proxy.register_for_execution(name="echo")(echo)

    user_proxy.initiate_chat(
        assistant,
        message="请调用 echo 工具，内容是：hello autogen 0.2",
    )


if __name__ == "__main__":
    main()
