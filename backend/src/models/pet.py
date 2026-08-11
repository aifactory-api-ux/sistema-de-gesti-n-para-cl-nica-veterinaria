import enum
import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, DateTime, Enum, ForeignKey, Float, Text, Date
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class Pet(Base):
    __tablename__ = "pets"

    pet_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    owner_id = Column(String, ForeignKey("owners.owner_id"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    species = Column(String(50), nullable=False)
    breed = Column(String(50), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String(10), default="unknown", nullable=False)
    color = Column(String(50), nullable=True)
    microchip_number = Column(String(50), nullable=True)
    weight = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    registration_date = Column(Date, nullable=False, default=datetime.utcnow().date)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False, onupdate=datetime.utcnow)

    owner = relationship("Owner", back_populates="pets")
    medical_records = relationship("MedicalRecord", back_populates="pet", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="pet", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="pet", cascade="all, delete-orphan")
