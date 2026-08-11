# SPEC.md — Sistema de Gestión para Clínica Veterinaria

## 1. TECHNOLOGY STACK

### Backend
- **Framework**: FastAPI 0.109.x (Python 3.11+)
- **ORM**: SQLAlchemy 2.0.x
- **Database**: PostgreSQL 15.x
- **Authentication**: JWT (python-jose) with bcrypt password hashing
- **Email Service**: SendGrid API 4.x / AWS SES SDK
- **Validation**: Pydantic 2.x
- **CORS**: python-cors (FastAPI middleware)
- **Migrations**: Alembic 1.13.x
- **Scheduler**: APScheduler 3.10.x (for notification jobs)

### Frontend
- **Framework**: React 18.x with TypeScript 5.x
- **Build Tool**: Vite 5.x
- **Routing**: React Router DOM 6.x
- **State Management**: Zustand 4.x
- **HTTP Client**: Axios 1.6.x
- **UI Components**: Custom components (as per UI/UX contract)
- **Date Handling**: date-fns 3.x
- **Form Validation**: React Hook Form 7.x with Zod resolver

### Infrastructure
- **Containerization**: Docker 24.x + Docker Compose 2.x
- **Cloud Platform**: AWS (EC2, RDS PostgreSQL, SES for email)
- **Web Server**: Nginx 1.25.x (production)

---

## 2. DATA CONTRACTS

### Python/Pydantic Models (Backend)

```python
# backend/shared/models.py

from pydantic import BaseModel, EmailStr, Field
from datetime import date, datetime
from typing import Optional, List, Literal
from enum import Enum


class UserRole(str, Enum):
    ADMIN = "admin"
    VETERINARIAN = "veterinarian"
    RECEPTIONIST = "receptionist"


class AppointmentStatus(str, Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"


class NotificationType(str, Enum):
    APPOINTMENT_REMINDER = "appointment_reminder"
    VACCINATION_DUE = "vaccination_due"
    GENERAL = "general"


class NotificationStatus(str, Enum):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"


class RecordType(str, Enum):
    CONSULTATION = "consultation"
    VACCINATION = "vaccination"
    SURGERY = "surgery"
    LABORATORY = "laboratory"
    CHECKUP = "checkup"
    OTHER = "other"


# User Model
class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    role: UserRole
    full_name: str = Field(..., min_length=1, max_length=100)


class UserCreate(UserBase):
    password: str = Field(..., min_length=8, max_length=100)


class UserResponse(UserBase):
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Owner Model
class OwnerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=20)
    address: Optional[str] = Field(None, max_length=255)
    notes: Optional[str] = Field(None, max_length=500)


class OwnerCreate(OwnerBase):
    pass


class OwnerUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, min_length=7, max_length=20)
    address: Optional[str] = Field(None, max_length=255)
    notes: Optional[str] = Field(None, max_length=500)


class OwnerResponse(OwnerBase):
    owner_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Pet Model
class PetBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    species: str = Field(..., min_length=1, max_length=50)
    breed: Optional[str] = Field(None, max_length=50)
    date_of_birth: Optional[date] = None
    gender: Literal["male", "female", "unknown"] = "unknown"
    color: Optional[str] = Field(None, max_length=50)
    microchip_number: Optional[str] = Field(None, max_length=50)
    weight: Optional[float] = Field(None, gt=0)
    notes: Optional[str] = Field(None, max_length=500)


class PetCreate(PetBase):
    owner_id: str


class PetUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    species: Optional[str] = Field(None, min_length=1, max_length=50)
    breed: Optional[str] = Field(None, max_length=50)
    date_of_birth: Optional[date] = None
    gender: Optional[Literal["male", "female", "unknown"]] = None
    color: Optional[str] = Field(None, max_length=50)
    microchip_number: Optional[str] = Field(None, max_length=50)
    weight: Optional[float] = Field(None, gt=0)
    notes: Optional[str] = Field(None, max_length=500)


class PetResponse(PetBase):
    pet_id: str
    owner_id: str
    registration_date: date
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PetWithOwner(PetResponse):
    owner: OwnerResponse


# Medical Record Model
class MedicalRecordBase(BaseModel):
    record_type: RecordType
    description: str = Field(..., min_length=1, max_length=1000)
    notes: Optional[str] = Field(None, max_length=1000)


class MedicalRecordCreate(MedicalRecordBase):
    pet_id: str
    veterinarian_id: str


class MedicalRecordUpdate(BaseModel):
    record_type: Optional[RecordType] = None
    description: Optional[str] = Field(None, min_length=1, max_length=1000)
    notes: Optional[str] = Field(None, max_length=1000)


class MedicalRecordResponse(MedicalRecordBase):
    record_id: str
    pet_id: str
    veterinarian_id: str
    record_date: datetime
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Appointment Model
class AppointmentBase(BaseModel):
    appointment_datetime: datetime
    reason: str = Field(..., min_length=1, max_length=255)
    notes: Optional[str] = Field(None, max_length=500)


class AppointmentCreate(AppointmentBase):
    pet_id: str
    owner_id: str


class AppointmentUpdate(BaseModel):
    appointment_datetime: Optional[datetime] = None
    reason: Optional[str] = Field(None, min_length=1, max_length=255)
    status: Optional[AppointmentStatus] = None
    notes: Optional[str] = Field(None, max_length=500)


class AppointmentResponse(AppointmentBase):
    appointment_id: str
    pet_id: str
    owner_id: str
    status: AppointmentStatus
    created_by_user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AppointmentWithDetails(AppointmentResponse):
    pet: PetResponse
    owner: OwnerResponse


# Notification Model
class NotificationBase(BaseModel):
    notification_type: NotificationType
    message: str = Field(..., min_length=1, max_length=500)
    scheduled_datetime: datetime


class NotificationCreate(NotificationBase):
    pet_id: str
    owner_id: str


class NotificationResponse(NotificationBase):
    notification_id: str
    pet_id: str
    owner_id: str
    sent_datetime: Optional[datetime] = None
    status: NotificationStatus
    created_at: datetime

    class Config:
        from_attributes = True


# Auth Models
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse


# Pagination
class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    page_size: int
    total_pages: int


# Dashboard Stats
class DashboardStats(BaseModel):
    total_pets: int
    total_appointments_today: int
    total_appointments_week: int
    total_appointments_pending: int
    upcoming_appointments: List[AppointmentWithDetails]
```

### TypeScript Interfaces (Frontend)

```typescript
// frontend/src/types/models.ts

export enum UserRole {
  ADMIN = 'admin',
  VETERINARIAN = 'veterinarian',
  RECEPTIONIST = 'receptionist',
}

export enum AppointmentStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
}

export enum NotificationType {
  APPOINTMENT_REMINDER = 'appointment_reminder',
  VACCINATION_DUE = 'vaccination_due',
  GENERAL = 'general',
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
}

export enum RecordType {
  CONSULTATION = 'consultation',
  VACCINATION = 'vaccination',
  SURGERY = 'surgery',
  LABORATORY = 'laboratory',
  CHECKUP = 'checkup',
  OTHER = 'other',
}

export interface User {
  user_id: string;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  created_at: string;
  updated_at: string;
}

export interface Owner {
  owner_id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Pet {
  pet_id: string;
  owner_id: string;
  name: string;
  species: string;
  breed?: string;
  date_of_birth?: string;
  gender: 'male' | 'female' | 'unknown';
  color?: string;
  microchip_number?: string;
  weight?: number;
  notes?: string;
  registration_date: string;
  created_at: string;
  updated_at: string;
}

export interface PetWithOwner extends Pet {
  owner: Owner;
}

export interface MedicalRecord {
  record_id: string;
  pet_id: string;
  veterinarian_id: string;
  record_type: RecordType;
  record_date: string;
  description: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  appointment_id: string;
  pet_id: string;
  owner_id: string;
  appointment_datetime: string;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  created_by_user_id: string;
  created_at: string;
  updated_at: string;
}

export interface AppointmentWithDetails extends Appointment {
  pet: Pet;
  owner: Owner;
}

export interface Notification {
  notification_id: string;
  pet_id: string;
  owner_id: string;
  notification_type: NotificationType;
  scheduled_datetime: string;
  sent_datetime?: string;
  status: NotificationStatus;
  message: string;
  created_at: string;
}

export interface DashboardStats {
  total_pets: number;
  total_appointments_today: number;
  total_appointments_week: number;
  total_appointments_pending: number;
  upcoming_appointments: AppointmentWithDetails[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}
```

---

## 3. API ENDPOINTS

### Authentication Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|----------|
| POST | /api/v1/auth/login | User login | LoginRequest | TokenResponse |
| POST | /api/v1/auth/logout | User logout | - | { success: true } |
| GET | /api/v1/auth/me | Get current user | - | User |

### Pet Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|----------|
| GET | /api/v1/pets | List all pets (paginated) | query: page, page_size, search, species | PaginatedResponse<PetWithOwner> |
| POST | /api/v1/pets | Create new pet | PetCreate | PetResponse |
| GET | /api/v1/pets/{pet_id} | Get pet details with owner | - | PetWithOwner |
| PUT | /api/v1/pets/{pet_id} | Update pet | PetUpdate | PetResponse |
| DELETE | /api/v1/pets/{pet_id} | Delete pet | - | { success: true } |
| GET | /api/v1/pets/{pet_id}/medical-records | Get pet medical history | query: page, page_size | PaginatedResponse<MedicalRecord> |
| POST | /api/v1/pets/{pet_id}/medical-records | Add medical record | MedicalRecordCreate | MedicalRecordResponse |
| GET | /api/v1/pets/{pet_id}/appointments | Get pet appointments | query: status, from_date, to_date | AppointmentWithDetails[] |

### Owner Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|----------|
| GET | /api/v1/owners | List all owners (paginated) | query: page, page_size, search | PaginatedResponse<Owner> |
| POST | /api/v1/owners | Create new owner | OwnerCreate | OwnerResponse |
| GET | /api/v1/owners/{owner_id} | Get owner details | - | OwnerResponse |
| PUT | /api/v1/owners/{owner_id} | Update owner | OwnerUpdate | OwnerResponse |
| DELETE | /api/v1/owners/{owner_id} | Delete owner | - | { success: true } |
| GET | /api/v1/owners/{owner_id}/pets | Get owner's pets | - | Pet[] |

### Appointment Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|----------|
| GET | /api/v1/appointments | List appointments (paginated) | query: page, page_size, status, from_date, to_date | PaginatedResponse<AppointmentWithDetails> |
| POST | /api/v1/appointments | Create appointment | AppointmentCreate | AppointmentResponse |
| GET | /api/v1/appointments/{appointment_id} | Get appointment details | - | AppointmentWithDetails |
| PUT | /api/v1/appointments/{appointment_id} | Update appointment | AppointmentUpdate | AppointmentResponse |
| DELETE | /api/v1/appointments/{appointment_id} | Cancel appointment | - | { success: true } |
| GET | /api/v1/appointments/upcoming | Get upcoming appointments (next 7 days) | - | AppointmentWithDetails[] |

### Medical Record Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|----------|
| GET | /api/v1/medical-records/{record_id} | Get medical record | - | MedicalRecordResponse |
| PUT | /api/v1/medical-records/{record_id} | Update medical record | MedicalRecordUpdate | MedicalRecordResponse |
| DELETE | /api/v1/medical-records/{record_id} | Delete medical record | - | { success: true } |

### Notification Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|----------|
| GET | /api/v1/notifications | List notifications | query: status, type | NotificationResponse[] |
| POST | /api/v1/notifications/send-test | Send test email notification | { owner_id: string, message: string } | NotificationResponse |

### Dashboard Endpoints

| Method | Path | Description | Request Body | Response |
|--------|------|-------------|--------------|