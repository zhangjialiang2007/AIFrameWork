"""与官方 forge.app:app 等价的入口，但使用 DemoAgent。"""

import os
from pathlib import Path

from forge.agent_protocol.database.db import AgentDB
from forge.file_storage import FileStorageBackendName, get_storage

from .agent import DemoAgent

database_name = os.getenv("DATABASE_STRING")
workspace = get_storage(FileStorageBackendName.LOCAL, root_path=Path("workspace"))
database = AgentDB(database_name, debug_enabled=False)
agent = DemoAgent(database=database, workspace=workspace)

app = agent.get_agent_app()
