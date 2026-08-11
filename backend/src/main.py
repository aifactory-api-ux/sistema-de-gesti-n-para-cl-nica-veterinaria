import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from backend.src.database import engine, SessionLocal
from sqlalchemy import select
from backend.src.models import Base, User, UserRole
from backend.src.auth import hash_password
from backend.src.routers import auth, users
from backend.src.scheduler import start_scheduler

app = FastAPI(title="Sistema de Gestión para Clínica Veterinaria - Auth & User Management")

origins = ["http://localhost", "https://clinicaveterinaria.local"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    # Create DB tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed admin user if not exists
    async with SessionLocal() as session:
        result = await session.execute(
            select(User).where(User.username == "admin")
        )
        admin_user = result.scalar_one_or_none()
        if admin_user is None:
            admin = User(
                username="admin",
                email="admin@clinicaveterinaria.local",
                full_name="Administrador",
                role=UserRole.admin,
                password_hash=hash_password("admin123"),
            )
            session.add(admin)
            await session.commit()

    # Start notification scheduler
    start_scheduler()


app.include_router(auth.router)
app.include_router(users.router)
