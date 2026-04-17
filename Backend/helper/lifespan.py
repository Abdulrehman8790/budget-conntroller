from contextlib import asynccontextmanager
from fastapi import FastAPI
from tortoise import Tortoise

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize Tortoise ORM
    await Tortoise.init(
        db_url="sqlite://db.sqlite3",
        modules={"models": ["model.budget", "model.user", "model.month"]}
    )
    await Tortoise.generate_schemas()
    try:
        yield
    finally:
        # Shutdown: Close Tortoise ORM connections
        await Tortoise.close_connections()
