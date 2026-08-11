from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.exc import IntegrityError
from typing import List
from backend.src.dependencies import get_current_user, require_role, get_db_session
from backend.src.models import User, UserRole
from backend.src.auth import hash_password
from backend.src.schemas import UserResponse, UserCreate
from backend.src.services.user_service import create_user

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/", response_model=List[UserResponse])
async def list_users(db: AsyncSession = Depends(get_db_session),
                     current_user: User = Depends(require_role([UserRole.admin, UserRole.veterinarian, UserRole.receptionist]))):
    result = await db.execute(select(User))
    users = result.scalars().all()
    return [UserResponse.from_orm(user) for user in users]


@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user_endpoint(user_create: UserCreate,
                               db: AsyncSession = Depends(get_db_session),
                               current_user: User = Depends(require_role([UserRole.admin]))):
    try:
        user = await create_user(db, user_create)
        return UserResponse.from_orm(user)
    except IntegrityError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Nombre de usuario o correo ya existe")


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(user_id: str,
                   db: AsyncSession = Depends(get_db_session),
                   current_user: User = Depends(require_role([UserRole.admin, UserRole.veterinarian, UserRole.receptionist]))):
    result = await db.execute(select(User).where(User.user_id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado")
    return UserResponse.from_orm(user)


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(user_id: str, user_update: UserCreate,
                      db: AsyncSession = Depends(get_db_session),
                      current_user: User = Depends(require_role([UserRole.admin]))):
    result = await db.execute(select(User).where(User.user_id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado")

    user.username = user_update.username
    user.email = user_update.email
    user.full_name = user_update.full_name
    user.role = UserRole(user_update.role)
    user.password_hash = hash_password(user_update.password) if user_update.password else user.password_hash
    try:
        await db.commit()
        await db.refresh(user)
        return UserResponse.from_orm(user)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Nombre de usuario o correo ya existe")


@router.delete("/{user_id}")
async def delete_user(user_id: str,
                      db: AsyncSession = Depends(get_db_session),
                      current_user: User = Depends(require_role([UserRole.admin]))):
    result = await db.execute(select(User).where(User.user_id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado")
    await db.delete(user)
    await db.commit()
    return {"success": True}
