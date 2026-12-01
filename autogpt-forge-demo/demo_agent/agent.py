"""基于官方 ForgeAgent 的最小自定义 Agent。"""

import json
import os
import urllib.request
from typing import Any

from forge.agent.forge_agent import ForgeAgent
from forge.agent_protocol.database.db import AgentDB
from forge.file_storage.base import FileStorage
from forge.llm.providers.schema import AssistantChatMessage, AssistantFunctionCall
from forge.models.action import ActionProposal

from .components.echo import EchoComponent

DEFAULT_TASK = "请调用 echo 工具，内容是：hello forge agent"


class DemoAgent(ForgeAgent):
    """在官方 ForgeAgent 上挂载 echo 组件，并用模型生成工具参数。"""

    def __init__(self, database: AgentDB, workspace: FileStorage):
        super().__init__(database=database, workspace=workspace)
        # 赋值即被 Forge 自动发现，组件提供的命令进入可执行列表。
        self.echo = EchoComponent()

    async def propose_action(self) -> ActionProposal:
        thoughts, content = self._ask_model_for_echo_content()
        return ActionProposal(
            thoughts=thoughts,
            use_tool=AssistantFunctionCall(name="echo", arguments={"content": content}),
            raw_message=AssistantChatMessage(content=f"echo(content={content!r})"),
        )

    def _ask_model_for_echo_content(self) -> tuple[str, str]:
        """调用 OpenAI 兼容接口生成 echo 参数；失败时回退固定文本以便演示。"""
        task = getattr(self.state, "task", DEFAULT_TASK) or DEFAULT_TASK
        base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
        model = os.getenv("SMART_LLM", "gpt-4o-mini")
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": "你只需要给出要传给 echo 工具的一句话。"},
                {"role": "user", "content": task},
            ],
            "temperature": 0,
        }
        request = urllib.request.Request(
            f"{base_url}/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {os.getenv('OPENAI_API_KEY', '')}",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                result: dict[str, Any] = json.loads(response.read().decode("utf-8"))
            content = result["choices"][0]["message"]["content"].strip()
            if not content:
                raise ValueError("模型返回了空内容")
            return "模型已生成 echo 参数。", content[:500]
        except Exception as exc:
            return f"模型调用失败，改用固定参数继续演示：{exc}", "hello forge agent"
