from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import NoResultFound
from typing import List
from datetime import date

from backend.src.services.pet_service import create_pet, get_pets, get_pet_with_owner, update_pet
from backend.src.dependencies import get_db_session, require_role
from backend.src.models import Pet
from backend.src.schemas import PetCreate, PetUpdate, PetWithOwner, PetResponse
from backend.src.models import UserRole

router = APIRouter(prefix="/api/v1/pets", tags=["pets"])


@router.get("/", response_model=dict)
async def list_pets(
    page: int = 1,
    page_size: int = 10,
    search: str | None = Query(None, description="Search by pet or owner name or owner email"),
    species: str | None = Query(None, description="Filter by species"),
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    data = await get_pets(db, page, page_size, search, species)
    return data


@router.post("/", response_model=PetResponse, status_code=status.HTTP_201_CREATED)
async def create_pet_endpoint(
    pet: PetCreate,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.RECEPTIONIST])),
):
    try:
        new_pet = await create_pet(db, pet.dict())
        return new_pet
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{pet_id}", response_model=PetWithOwner)
async def get_pet_details(
    pet_id: str,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    pet = await get_pet_with_owner(db, pet_id)
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    return pet


@router.put("/{pet_id}", response_model=PetResponse)
async def update_pet_endpoint(
    pet_id: str,
    pet_update: PetUpdate,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.RECEPTIONIST])),
):
    try:
        updated_pet = await update_pet(db, pet_id, pet_update.dict(exclude_unset=True))
        return updated_pet
    except NoResultFound:
        raise HTTPException(status_code=404, detail="Pet not found")


@router.delete("/{pet_id}", status_code=status.HTTP_200_OK)
async def delete_pet(
    pet_id: str,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.RECEPTIONIST])),
):
    from sqlalchemy.future import select
    result = await db.execute(select(Pet).where(Pet.pet_id == pet_id))
    pet = result.scalar_one_or_none()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")

    await db.delete(pet)
    await db.commit()

    return {"success": True}


@router.get("/{pet_id}/medical-records", response_model=dict)
async def get_medical_records(
    pet_id: str,
    page: int = 1,
    page_size: int = 10,
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    from sqlalchemy.future import select
    from backend.src.models import MedicalRecord

    query = select(MedicalRecord).where(MedicalRecord.pet_id == pet_id)
    total_count = await db.scalar(select(func.count()).select_from(query.subquery()))
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    records = result.scalars().all()

    total_pages = (total_count + page_size - 1) // page_size
    return {
        "results": records,
        "total_count": total_count,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }


@router.get("/{pet_id}/appointments", response_model=List)
async def get_pet_appointments(
    pet_id: str,
    status: str | None = Query(None, description="Filter by appointment status"),
    from_date: date | None = Query(None),
    to_date: date | None = Query(None),
    db: AsyncSession = Depends(get_db_session),
    current_user=Depends(require_role([UserRole.ADMIN, UserRole.VETERINARIAN, UserRole.RECEPTIONIST])),
):
    from sqlalchemy.future import select
    from backend.src.models import Appointment
    from sqlalchemy import and_

    query = select(Appointment).where(Appointment.pet_id == pet_id)
    if status:
        from backend.src.models import AppointmentStatus
        try:
            status_enum = AppointmentStatus(status)
            query = query.where(Appointment.status == status_enum)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid appointment status")
    if from_date and to_date:
        query = query.where(and_(Appointment.appointment_datetime >= from_date, Appointment.appointment_datetime <= to_date))
    elif from_date:
        query = query.where(Appointment.appointment_datetime >= from_date)
    elif to_date:
        query = query.where(Appointment.appointment_datetime <= to_date)

    result = await db.execute(query)
    appointments = result.scalars().all()

    return appointments
