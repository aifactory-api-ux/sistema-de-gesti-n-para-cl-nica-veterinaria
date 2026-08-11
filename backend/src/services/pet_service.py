from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from sqlalchemy.exc import NoResultFound

from backend.src.models import Pet, Owner


async def create_pet(db: AsyncSession, pet_data: dict) -> Pet:
    # Verificar si el owner existe
    owner_id = pet_data.get("owner_id")
    owner_res = await db.execute(select(Owner).where(Owner.owner_id == owner_id))
    owner = owner_res.scalar_one_or_none()
    if not owner:
        raise ValueError("Owner not found")

    new_pet = Pet(**pet_data)
    db.add(new_pet)
    await db.commit()
    await db.refresh(new_pet)
    return new_pet


async def get_pets(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 10,
    search: str | None = None,
    species: str | None = None
):
    query = select(Pet).join(Owner).options()
    if search:
        search_pattern = f"%{search.lower()}%"
        query = query.where(
            func.lower(Pet.name).like(search_pattern) |
            func.lower(Owner.name).like(search_pattern) |
            func.lower(Owner.email).like(search_pattern)
        )
    if species:
        query = query.where(func.lower(Pet.species) == species.lower())

    total_count = await db.scalar(select(func.count()).select_from(query.subquery()))
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    pets = result.scalars().unique().all()

    total_pages = (total_count + page_size - 1) // page_size
    return {
        "results": pets,
        "total_count": total_count,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }


async def get_pet_with_owner(db: AsyncSession, pet_id: str) -> Pet | None:
    query = select(Pet).where(Pet.pet_id == pet_id).options()
    result = await db.execute(query)
    pet = result.scalar_one_or_none()
    return pet


async def update_pet(db: AsyncSession, pet_id: str, pet_data: dict) -> Pet:
    query = select(Pet).where(Pet.pet_id == pet_id)
    result = await db.execute(query)
    pet = result.scalar_one_or_none()
    if not pet:
        raise NoResultFound("Pet not found")

    for key, value in pet_data.items():
        setattr(pet, key, value)

    await db.commit()
    await db.refresh(pet)
    return pet
