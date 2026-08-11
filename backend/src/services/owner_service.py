from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func

from backend.src.models import Owner


async def create_owner(db: AsyncSession, owner_data: dict) -> Owner:
    # Crear instancia del dueño
    new_owner = Owner(**owner_data)
    db.add(new_owner)
    await db.commit()
    await db.refresh(new_owner)
    return new_owner


async def get_owners(db: AsyncSession, page: int = 1, page_size: int = 10, search: str | None = None):
    query = select(Owner)
    if search:
        search_pattern = f"%{search}%"
        query = query.where(
            func.lower(Owner.name).like(search_pattern.lower())
            | func.lower(Owner.email).like(search_pattern.lower())
            | func.lower(Owner.phone).like(search_pattern.lower())
        )
    total_count = await db.scalar(select(func.count()).select_from(query.subquery()))
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    owners = result.scalars().all()

    total_pages = (total_count + page_size - 1) // page_size
    return {
        "results": owners,
        "total_count": total_count,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }
