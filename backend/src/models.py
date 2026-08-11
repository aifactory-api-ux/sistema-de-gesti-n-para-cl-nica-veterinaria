import enum
import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, DateTime, Enum, ForeignKey, Float, Text, Date
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class UserRole(enum.Enum):
    admin = "admin"
    veterinarian = "veterinarian"
    receptionist = "receptionist"


class AppointmentStatus(enum.Enum):
    scheduled = "scheduled"
    completed = "completed"
    cancelled = "cancelled"
    no_show = "no_show"


class NotificationType(enum.Enum):
    appointment_reminder = "appointment_reminder"
    vaccination_due = "vaccination_due"
    general = "general"


class NotificationStatus(enum.Enum):
    pending = "pending"
    sent = "sent"
    failed = "failed"


class RecordType(enum.Enum):
    consultation = "consultation"
    vaccination = "vaccination"
    surgery = "surgery"
    laboratory = "laboratory"
    checkup = "checkup"
    other = "other"


class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String(50), unique=True, nullable=False)
    password_hash = Column(String(128), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    full_name = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False, onupdate=datetime.utcnow)


class Owner(Base):
    __tablename__ = "owners"

    owner_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    phone = Column(String(20), nullable=False)
    address = Column(String(255), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False, onupdate=datetime.utcnow)

    pets = relationship("Pet", back_populates="owner", cascade="all, delete-orphan")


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


class MedicalRecord(Base):
    __tablename__ = "medical_records"

    record_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    pet_id = Column(String, ForeignKey("pets.pet_id"), nullable=False, index=True)
    veterinarian_id = Column(String, ForeignKey("users.user_id"), nullable=False, index=True)
    record_type = Column(Enum(RecordType), nullable=False)
    description = Column(Text, nullable=False)
    notes = Column(Text, nullable=True)
    record_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False, onupdate=datetime.utcnow)

    pet = relationship("Pet", back_populates="medical_records")
    veterinarian = relationship("User")


class Appointment(Base):
    __tablename__ = "appointments"

    appointment_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    pet_id = Column(String, ForeignKey("pets.pet_id"), nullable=False, index=True)
    owner_id = Column(String, ForeignKey("owners.owner_id"), nullable=False, index=True)
    appointment_datetime = Column(DateTime, nullable=False)
    reason = Column(String(255), nullable=False)
    status = Column(Enum(AppointmentStatus), nullable=False, default=AppointmentStatus.scheduled)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False, onupdate=datetime.utcnow)

    pet = relationship("Pet", back_populates="appointments")
    owner = relationship("Owner")


class Notification(Base):
    __tablename__ = "notifications"

    notification_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    pet_id = Column(String, ForeignKey("pets.pet_id"), nullable=False, index=True)
    owner_id = Column(String, ForeignKey("owners.owner_id"), nullable=False, index=True)
    notification_type = Column(Enum(NotificationType), nullable=False)
    scheduled_datetime = Column(DateTime, nullable=False)
    sent_datetime = Column(DateTime, nullable=True)
    status = Column(Enum(NotificationStatus), nullable=False, default=NotificationStatus.pending)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False, onupdate=datetime.utcnow)

    pet = relationship("Pet", back_populates="notifications")
    owner = relationship("Owner")
