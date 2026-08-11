from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import NoResultFound
from typing import List

from backend.src.services.owner_service import create_owner, get_owners
from backend.src.dependencies import get_db_session, require_role
from backend.src.models import Owner
from backend.src.schemas import OwnerCreate, OwnerUpdate, OwnerResponse
from backend.src.models import UserRole

router = APIRouter(prefix="/api/v1/owners", tags=["owners"])


@router.get("/", response_model=dict)
async def list_owners(
    page: int = 1,
    page_size: int = 10,
    search: str | None = None,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    data = await get_owners(db, page, page_size, search)
    return data


@router.post("/", response_model=OwnerResponse, status_code=status.HTTP_201_CREATED)
async def create_owner_endpoint(
    owner: OwnerCreate,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    new_owner = await create_owner(db, owner.dict())
    return new_owner


@router.get("/{owner_id}", response_model=OwnerResponse)
async def get_owner(
    owner_id: str,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    from sqlalchemy.future import select
    result = await db.execute(select(Owner).where(Owner.owner_id == owner_id))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(status_code=404, detail="Owner not found")
    return owner


@router.put("/{owner_id}", response_model=OwnerResponse)
async def update_owner(
    owner_id: str,
    owner_update: OwnerUpdate,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    from sqlalchemy.future import select
    result = await db.execute(select(Owner).where(Owner.owner_id == owner_id))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(status_code=404, detail="Owner not found")

    update_data = owner_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(owner, key, value)

    await db.commit()
    await db.refresh(owner)

    return owner


@router.delete("/{owner_id}", status_code=status.HTTP_200_OK)
async def delete_owner(
    owner_id: str,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN])),
):
    from sqlalchemy.future import select
    result = await db.execute(select(Owner).where(Owner.owner_id == owner_id))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(status_code=404, detail="Owner not found")

    await db.delete(owner)
    await db.commit()

    return {"success": True}


@router.get("/{owner_id}/pets", response_model=List)
async def get_owner_pets(
    owner_id: str,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    from sqlalchemy.future import select
    result = await db.execute(select(Owner).where(Owner.owner_id == owner_id))
    owner = result.scalar_one_or_none()
    if not owner:
        raise HTTPException(status_code=404, detail="Owner not found")

    await db.refresh(owner)
    return owner.pets
