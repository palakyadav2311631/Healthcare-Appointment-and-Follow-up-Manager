export type UserRole = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}

export interface DoctorProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  specialization: string;
  qualification: string;
  experience: number;
  workingHours: WorkingHours;
  slotDuration: number;
  leaveDays: string[];
}

export interface WorkingHours {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
}

export interface DayHours {
  start: string;
  end: string;
}

export interface SlotInfo {
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface Appointment {
  _id: string;
  patientId: User | string;
  doctorId: User | string;
  doctorProfileId: string | DoctorProfile;
  date: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  symptoms: string;
  preVisitSummary?: PreVisitSummary;
  postVisitNotes?: string;
  postVisitSummary?: PostVisitSummary;
  googleCalendarEventId?: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface PreVisitSummary {
  urgencyLevel: string;
  chiefComplaint: string;
  suggestedQuestions: string[];
  rawResponse: string;
}

export interface PostVisitSummary {
  diagnosis: string;
  medicationSchedule: string;
  followUpSteps: string;
  rawResponse: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
  doctorProfile?: any;
}

export interface ApiError {
  message: string;
  errors?: { field: string; message: string }[];
}
