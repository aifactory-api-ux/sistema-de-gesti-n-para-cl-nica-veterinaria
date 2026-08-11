from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import Body

from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta
from backend.src.dependencies import get_db_session
from backend.src.models import User, UserRole
from backend.src.auth import verify_password, create_access_token
from backend.src.schemas import UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


from fastapi import Request
from sqlalchemy.future import select


@router.post("/login")
async def login(
    request: Request,
    db: AsyncSession = Depends(get_db_session),
):
    body = await request.json()

    username = body.get("username")
    password = body.get("password")

    if not username or not password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username and password are required")

    stmt = await db.execute(select(User).where(User.username == username))
    user = stmt.scalar_one_or_none()

    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Nombre de usuario o contraseña incorrectos")

    access_token_expires = timedelta(minutes=60)
    access_token = create_access_token(
        data={"sub": user.username, "role": user.role.value},
        expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": access_token_expires.total_seconds(),
        "user": UserResponse.from_orm(user),
    }


@router.post("/logout")
async def logout():
    # Since JWT is stateless, logout can be handled client-side
    return {"success": True}


from backend.src.dependencies import get_current_user

@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return UserResponse.from_orm(current_user)
