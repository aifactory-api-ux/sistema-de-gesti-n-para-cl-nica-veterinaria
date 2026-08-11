from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.exc import IntegrityError
from backend.src.models import User, UserRole
from backend.src.auth import hash_password, verify_password
from backend.src.schemas import UserCreate


async def create_user(db: AsyncSession, user_create: UserCreate) -> User:
    user = User(
        username=user_create.username,
        email=user_create.email,
        full_name=user_create.full_name,
        role=UserRole(user_create.role),
        password_hash=hash_password(user_create.password),
    )
    db.add(user)
    try:
        await db.commit()
        await db.refresh(user)
        return user
    except IntegrityError:
        await db.rollback()
        raise


async def get_user_by_username(db: AsyncSession, username: str) -> User | None:
    stmt = select(User).where(User.username == username)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()
    return user


async def verify_password_async(plain_password: str, hashed_password: str) -> bool:
    # This can remain sync but wrapped async if preferred
    return verify_password(plain_password, hashed_password)
