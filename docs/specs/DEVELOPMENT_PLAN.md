# DEVELOPMENT PLAN: Sistema de Gestión para Clínica Veterinaria

## 1. ARCHITECTURE OVERVIEW

### Components
- **Frontend**: React 18 + TypeScript + Vite SPA with Zustand state management
- **Backend**: FastAPI (Python 3.11+) with SQLAlchemy 2.0 ORM
- **Database**: PostgreSQL 15 with auto-migration on startup
- **Authentication**: JWT Bearer tokens with role-based access (admin, veterinarian, receptionist)
- **Email**: SendGrid/AWS SES integration for appointment reminders
- **Infrastructure**: Docker + Docker Compose with healthchecks

### Data Models
- **User**: System users (admin, veterinarian, receptionist)
- **Owner**: Pet owners with contact information
- **Pet**: Registered pets linked to owners
- **MedicalRecord**: Health records (consultations, vaccinations, surgeries)
- **Appointment**: Scheduled appointments with status tracking
- **Notification**: Email notification queue with scheduling

### API Endpoints
- `POST /api/auth/login` - User authentication
- `GET/POST /api/pets` - List/Create pets
- `GET/PUT/DELETE /api/pets/{id}` - Get/Update/Delete pet
- `GET/POST /api/owners` - Owner CRUD
- `GET/POST /api/appointments` - Appointment management
- `GET/POST /api/medical-records` - Medical records
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/health` - Health check

### Folder Structure
```
project-root/
├── frontend/
│   ├── src/
│   │   ├── components/ui/    # Base UI components
│   │   ├── components/layout/ # Sidebar, Layout
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Zustand stores
│   │   ├── services/        # API services
│   │   ├── styles/         # Design tokens
│   │   └── types/           # TypeScript types
│   └── Dockerfile
├── backend/
│   ├── src/
│   │   ├── routers/         # API routes
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # Business logic
│   │   └── main.py          # FastAPI entry
│   └── Dockerfile
└── shared/
    └── types.ts
```

## 2. ACCEPTANCE CRITERIA
1. User can log in and receive JWT token with role-based access
2. Veterinarian can view complete pet medical history and add records
3. Receptionist can register new pets and schedule appointments
4. System sends email reminder 24 hours before scheduled appointment
5. Dashboard displays today's appointments, weekly stats, and upcoming reminders
6. All CRUD operations work for pets, owners, and appointments
7. Docker-compose starts all services with `./run.sh` — no manual steps
8. Health checks pass on all services before reporting readiness

## TEAM SCOPE
- **role-tl**: technical_lead (Foundation, architecture, shared contracts)
- **role-be**: backend_developer (All backend services)
- **role-fe**: frontend_developer (All frontend components and pages)
- **role-devops**: devops_support (Infrastructure, Docker, deployment)

---

## 3. EXECUTABLE ITEMS

### ITEM 1: Foundation — shared types, DB schema, config, models
**Goal:** Create all shared code that backend and frontend will import. This includes TypeScript interfaces, Pydantic models, PostgreSQL schema with indexes, and environment validation.

**Files to create:**
- shared/types.ts (create) - All TypeScript interfaces: User, Owner, Pet, MedicalRecord, Appointment, Notification, DashboardStats, enums (UserRole, AppointmentStatus, RecordType, NotificationType, NotificationStatus)
- shared/config.ts (create) - Environment variable validation for frontend (VITE_API_URL, VITE_APP_NAME)
- shared/utils.ts (create) - Shared utilities: date formatting, ID generation, validation helpers
- backend/src/config.py (create) - Pydantic settings for database URL, JWT secret, email credentials, with fail-fast validation
- backend/src/database.py (create) - SQLAlchemy engine, session factory, connection pool config
- backend/src/models/__init__.py (create) - SQLAlchemy models: User, Owner, Pet, MedicalRecord, Appointment, Notification
- backend/src/db/schema.sql (create) - Complete PostgreSQL schema: tables with constraints, indexes on foreign keys, UUID primary keys, timestamps
- backend/requirements.txt (create) - All Python dependencies: fastapi, uvicorn, sqlalchemy, pydantic, pydantic-settings, python-jose, bcrypt, alembic, asyncpg, apscheduler, aiosmtplib
- frontend/src/types/models.ts (create) - Re-export shared TypeScript types for frontend use
- frontend/src/styles/tokens.ts (create) - Design tokens verbatim from UI/UX contract: colors, typography, spacing, radii, shadows

**Dependencies:** None
**Validation:** Run `python -c "from backend.src.config import Settings; print('Config OK')"` and `npx tsc --noEmit --project frontend/tsconfig.json` to verify type compilation
**Role:** role-tl (technical_lead)

---

### ITEM 2: Backend — Authentication & User Management
**Goal:** Implement JWT authentication service, user CRUD endpoints, password hashing with bcrypt, role-based access control middleware, and login/logout endpoints.

**Files to create:**
- backend/src/auth.py (create) - JWT token creation/validation, password hashing/verification, token expiry configuration
- backend/src/dependencies.py (create) - FastAPI dependencies: get_current_user, require_role(roles), get_db_session
- backend/src/routers/auth.py (create) - POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me
- backend/src/routers/users.py (create) - CRUD endpoints: GET/POST /api/users, GET/PUT/DELETE /api/users/{user_id}
- backend/src/services/user_service.py (create) - User business logic: create_user, get_user_by_username, verify_password, update_last_login
- backend/src/main.py (create) - FastAPI app with CORS, routers, startup event (create tables if not exist, seed admin user), lifespan events
- backend/src/schemas.py (create) - Pydantic request/response schemas for all models
- backend/Dockerfile (create) - Multi-stage build: python:3.11-slim, install deps, non-root user, CMD uvicorn src.main:app

**Dependencies:** Item 1
**Validation:** `curl -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin123"}'` returns JWT token
**Role:** role-be (backend_developer)

---

### ITEM 3: Backend — Pet & Owner Management
**Goal:** Implement owner and pet CRUD endpoints, including search, pagination, and pet-owner relationship management.

**Files to create:**
- backend/src/routers/owners.py (create) - GET/POST /api/owners, GET/PUT/DELETE /api/owners/{owner_id}, GET /api/owners/{id}/pets
- backend/src/routers/pets.py (create) - GET/POST /api/pets, GET/PUT/DELETE /api/pets/{pet_id}, GET /api/pets/{id}/medical-records, GET /api/pets/{id}/appointments
- backend/src/services/owner_service.py (create) - Owner business logic: create_owner, get_owners (with pagination), search_owners
- backend/src/services/pet_service.py (create) - Pet business logic: create_pet, get_pets (with filters), get_pet_with_owner, update_pet
- backend/src/models/pet.py (create) - SQLAlchemy Pet model with relationships to Owner, MedicalRecords, Appointments

**Dependencies:** Item 1, Item 2
**Validation:** Create an owner and a pet linked to that owner; verify with GET endpoints returning correct relationships
**Role:** role-be (backend_developer)

---

### ITEM 4: Backend — Appointments & Medical Records
**Goal:** Implement appointment scheduling, status management, medical record creation and retrieval with veterinarian attribution.

**Files to create:**
- backend/src/routers/appointments.py (create) - GET/POST /api/appointments, GET/PUT/DELETE /api/appointments/{id}, PUT /api/appointments/{id}/status
- backend/src/routers/medical_records.py (create) - GET/POST /api/medical-records, GET/PUT/DELETE /api/medical-records/{id}, GET /api/medical-records/pet/{pet_id}
- backend/src/services/appointment_service.py (create) - Appointment logic: create_appointment, get_upcoming, update_status, get_appointments_by_date_range
- backend/src/services/medical_record_service.py (create) - Medical record logic: create_record, get_records_by_pet, get_records_by_veterinarian
- backend/src/routers/dashboard.py (create) - GET /api/dashboard/stats returning: total_pets, appointments_today, appointments_week, pending_count, upcoming_appointments

**Dependencies:** Item 1, Item 2
**Validation:** Schedule an appointment and verify it appears in dashboard stats and upcoming list
**Role:** role-be (backend_developer)

---

### ITEM 5: Backend — Notifications & Email Service
**Goal:** Implement notification scheduling, APScheduler jobs for appointment reminders, email sending via SendGrid/SES, and notification status tracking.

**Files to create:**
- backend/src/routers/notifications.py (create) - GET/POST /api/notifications, GET /api/notifications/pending, GET /api/notifications/history
- backend/src/services/notification_service.py (create) - Notification logic: schedule_reminder, get_pending_notifications, mark_as_sent, mark_as_failed
- backend/src/services/email_service.py (create) - Email sending: send_email_via_sendgrid/ses, compose_appointment_reminder_email, compose_vaccination_due_email
- backend/src/scheduler.py (create) - APScheduler setup: daily job to send reminders 24h before appointments, job store persistence
- backend/src/main.py (modify) - Add scheduler start/stop in lifespan events

**Dependencies:** Item 1, Item 4
**Validation:** Create appointment for tomorrow, verify notification is scheduled; check notification status changes from pending to sent
**Role:** role-be (backend_developer)

---

### ITEM 6: Frontend — Core (Layout, Routing, Auth, API Client)
**Goal:** Create the main React app structure: routing setup, authentication context with Zustand, API client with axios interceptors, and the main layout with sidebar.

**Files to create:**
- frontend/src/main.tsx (create) - React entry point, providers setup
- frontend/src/App.tsx (create) - Router configuration with protected routes
- frontend/src/App.css (create) - Global styles, CSS variables from tokens
- frontend/src/components/layout/Layout.tsx (create) - Main layout wrapper with sidebar
- frontend/src/components/layout/Sidebar.tsx (create) - Navigation sidebar with links to Dashboard, Mascotas, Clientes, Citas, Notificaciones, Usuarios
- frontend/src/components/layout/Header.tsx (create) - Top header with user info and logout
- frontend/src/hooks/useAuth.ts (create) - Zustand store for authentication state
- frontend/src/services/api.ts (create) - Axios instance with base URL, auth headers interceptor, error handling
- frontend/src/pages/Login.tsx (create) - Login form with username/password fields

**Dependencies:** Item 1
**Validation:** Navigate to / and get redirected to /login if not authenticated; login redirects to /dashboard
**Role:** role-fe (frontend_developer)

---

### ITEM 7: Frontend — Dashboard Page
**Goal:** Implement the dashboard page displaying statistics cards, today's appointments, upcoming reminders, and quick action buttons.

**Files to create:**
- frontend/src/pages/Dashboard.tsx (create) - Dashboard with stats grid, today's appointments list, upcoming reminders
- frontend/src/components/ui/StatCard.tsx (create) - Card showing a metric (total pets, appointments today, etc.)
- frontend/src/components/ui/AppointmentCard.tsx (create) - Card displaying appointment info (pet name, time, owner, status)
- frontend/src/components/ui/Button.tsx (create) - Primary and secondary button variants
- frontend/src/components/ui/Card.tsx (create) - Base card component with shadow and border radius
- frontend/src/components/ui/Toast.tsx (create) - Toast notification component for success/error messages

**Dependencies:** Item 1, Item 6
**Validation:** Dashboard loads and displays stats from /api/dashboard/stats; clicking appointment opens detail
**Role:** role-fe (frontend_developer)

---

### ITEM 8: Frontend — Pets Management (List & Detail)
**Goal:** Implement the pets listing page with search/filter, and the pet detail page with complete medical history.

**Files to create:**
- frontend/src/pages/Pets.tsx (create) - Pets list with search bar, filter by species, pagination
- frontend/src/pages/PetDetail.tsx (create) - Full pet profile: basic info, owner info, medical history tab, appointments tab
- frontend/src/components/ui/Table.tsx (create) - Data table with headers, rows, pagination controls
- frontend/src/components/ui/Input.tsx (create) - Text input with label, placeholder, error state
- frontend/src/components/ui/Select.tsx (create) - Dropdown select with options, label
- frontend/src/components/ui/DatePicker.tsx (create) - Date picker input component
- frontend/src/components/ui/Modal.tsx (create) - Modal dialog for forms
- frontend/src/components/forms/PetForm.tsx (create) - Form for creating/editing pets

**Dependencies:** Item 1, Item 6
**Validation:** Pet list shows all pets; clicking a pet opens detail view with complete history; create pet form submits successfully
**Role:** role-fe (frontend_developer)

---

### ITEM 9: Frontend — Appointments & Medical Records Pages
**Goal:** Implement appointment scheduling, calendar view, and medical record creation forms.

**Files to create:**
- frontend/src/pages/Appointments.tsx (create) - Appointments list with date filter, status badges, create button
- frontend/src/pages/AppointmentForm.tsx (create) - Form to create/edit appointment with pet selector, date/time picker
- frontend/src/pages/MedicalRecords.tsx (create) - Medical records list filtered by pet
- frontend/src/pages/MedicalRecordForm.tsx (create) - Form to add medical record with type selector, description, notes
- frontend/src/components/ui/Badge.tsx (create) - Status badge (scheduled=blue, completed=green, cancelled=red)
- frontend/src/components/ui/Alert.tsx (create) - Alert/notification banner component
- frontend/src/components/forms/OwnerForm.tsx (create) - Form for creating/editing owners

**Dependencies:** Item 1, Item 6
**Validation:** Create appointment and verify it appears in list; add medical record and see it in pet detail
**Role:** role-fe (frontend_developer)

---

### ITEM 10: Infrastructure & Deployment
**Goal:** Complete Docker orchestration with all services, healthchecks, proper startup order, and documentation for zero-manual-step deployment.

**Files to create:**
- docker-compose.yml (create) - Services: backend (depends on db healthy), frontend (depends on backend healthy), db (postgres 15 with healthcheck), redis (for scheduler), nginx (reverse proxy for frontend). Healthchecks on all services. Network configuration.
- .env.example (create) - All environment variables: DATABASE_URL, JWT_SECRET, SENDGRID_API_KEY, VITE_API_URL, REDIS_URL with descriptions
- .gitignore (create) - node_modules, dist, __pycache__, .env, *.pyc, .pytest_cache
- .dockerignore (create) - .git, node_modules, *.log, dist, .env
- run.sh (create) - Check