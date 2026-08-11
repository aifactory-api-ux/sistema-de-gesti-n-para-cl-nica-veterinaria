// shared/types.ts

export enum UserRole {
  ADMIN = "admin",
  VETERINARIAN = "veterinarian",
  RECEPTIONIST = "receptionist",
}

export enum AppointmentStatus {
  SCHEDULED = "scheduled",
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  NO_SHOW = "no_show",
}

export enum NotificationType {
  APPOINTMENT_REMINDER = "appointment_reminder",
  VACCINATION_DUE = "vaccination_due",
  GENERAL = "general",
}

export enum NotificationStatus {
  PENDING = "pending",
  SENT = "sent",
  FAILED = "failed",
}

export enum RecordType {
  CONSULTATION = "consultation",
  VACCINATION = "vaccination",
  SURGERY = "surgery",
  LABORATORY = "laboratory",
  CHECKUP = "checkup",
  OTHER = "other",
}

// User Interfaces
export interface User {
  user_id: string;
  username: string;
  email: string;
  role: UserRole;
  full_name: string;
  created_at: string; // ISO Date string
  updated_at: string; // ISO Date string
}

export interface UserCreate {
  username: string;
  email: string;
  password: string;
  role: UserRole;
  full_name: string;
}

// Owner Interfaces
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

export interface OwnerCreate {
  name: string;
  email: string;
  phone: string;
  address?: string;
  notes?: string;
}

export interface OwnerUpdate {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
}

// Pet Interfaces
export interface Pet {
  pet_id: string;
  owner_id: string;
  name: string;
  species: string;
  breed?: string;
  date_of_birth?: string; // ISO Date string
  gender: "male" | "female" | "unknown";
  color?: string;
  microchip_number?: string;
  weight?: number;
  notes?: string;
  registration_date: string; // ISO Date string
  created_at: string;
  updated_at: string;
}

export interface PetCreate {
  owner_id: string;
  name: string;
  species: string;
  breed?: string;
  date_of_birth?: string; // ISO Date string
  gender?: "male" | "female" | "unknown";
  color?: string;
  microchip_number?: string;
  weight?: number;
  notes?: string;
}

export interface PetUpdate {
  name?: string;
  species?: string;
  breed?: string;
  date_of_birth?: string; // ISO Date string
  gender?: "male" | "female" | "unknown";
  color?: string;
  microchip_number?: string;
  weight?: number;
  notes?: string;
}

export interface PetWithOwner extends Pet {
  owner: Owner;
}

// MedicalRecord Interfaces
export interface MedicalRecord {
  record_id: string;
  pet_id: string;
  veterinarian_id: string;
  record_type: RecordType;
  description: string;
  notes?: string;
  record_date: string; // ISO Date string
  created_at: string;
  updated_at: string;
}

export interface MedicalRecordCreate {
  pet_id: string;
  veterinarian_id: string;
  record_type: RecordType;
  description: string;
  notes?: string;
}

export interface MedicalRecordUpdate {
  record_type?: RecordType;
  description?: string;
  notes?: string;
}

// Appointment Interfaces
export interface Appointment {
  appointment_id: string;
  pet_id: string;
  owner_id: string;
  appointment_datetime: string; // ISO Date string
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface AppointmentCreate {
  pet_id: string;
  owner_id: string;
  appointment_datetime: string; // ISO Date string
  reason: string;
  notes?: string;
}

export interface AppointmentUpdate {
  appointment_datetime?: string; // ISO Date string
  reason?: string;
  status?: AppointmentStatus;
  notes?: string;
}

// Notification Interfaces
export interface Notification {
  notification_id: string;
  pet_id: string;
  owner_id: string;
  notification_type: NotificationType;
  scheduled_datetime: string; // ISO Date string
  sent_datetime?: string; // ISO Date string
  status: NotificationStatus;
  message: string;
  created_at: string;
  updated_at: string;
}

// Dashboard Stats
export interface DashboardStats {
  total_pets: number;
  total_appointments_today: number;
  upcoming_appointments: number;
  notifications_pending: number;
}
