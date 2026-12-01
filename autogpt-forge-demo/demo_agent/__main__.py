"""本示例启动入口：使用官方 Forge 服务框架运行 DemoAgent。"""

import os
from pathlib import Path

import uvicorn
from dotenv import load_dotenv


def main() -> None:
    # 显式加载本示例的 .env，避免依赖启动时的工作目录。
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("demo_agent.app:app", host="localhost", port=port, log_level="error")


if __name__ == "__main__":
    main()
