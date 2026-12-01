"""最小 Forge 组件：提供 echo 命令，用于观察工具调用结果。"""

import json
from typing import Iterator

from forge.agent.components import AgentComponent
from forge.agent.protocols import CommandProvider
from forge.command import Command, command
from forge.models.json_schema import JSONSchema


class EchoComponent(AgentComponent, CommandProvider):
    """把输入文本原样返回，便于验证 Agent 的工具链路。"""

    def get_commands(self) -> Iterator[Command]:
        yield self.echo

    @command(
        ["echo"],
        "把输入的文本原样返回，用于测试工具调用链路。",
        {
            "content": JSONSchema(
                type=JSONSchema.Type.STRING,
                description="要回显的文本内容",
                required=True,
            )
        },
    )
    def echo(self, content: str) -> str:
        # Forge 命令约定返回 JSON 字符串，便于上层统一展示。
        return json.dumps({"received": content}, ensure_ascii=False, indent=2)
