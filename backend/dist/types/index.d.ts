import { Request } from 'express';
export declare enum UserRole {
    PATIENT = "patient",
    DOCTOR = "doctor",
    ADMIN = "admin"
}
export declare enum AppointmentStatus {
    SCHEDULED = "scheduled",
    CONFIRMED = "confirmed",
    COMPLETED = "completed",
    CANCELLED = "cancelled",
    RESCHEDULED = "rescheduled"
}
export declare enum NotificationStatus {
    PENDING = "pending",
    SENT = "sent",
    FAILED = "failed"
}
export declare enum UrgencyLevel {
    LOW = "Low",
    MEDIUM = "Medium",
    HIGH = "High"
}
export interface IUser {
    _id: string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface IDoctorProfile {
    _id: string;
    userId: string | IUser;
    specialization: string;
    qualification: string;
    experience: number;
    workingHours: IWorkingHours;
    slotDuration: number;
    leaveDays: string[];
    createdAt: Date;
    updatedAt: Date;
}
export interface IWorkingHours {
    monday?: {
        start: string;
        end: string;
    };
    tuesday?: {
        start: string;
        end: string;
    };
    wednesday?: {
        start: string;
        end: string;
    };
    thursday?: {
        start: string;
        end: string;
    };
    friday?: {
        start: string;
        end: string;
    };
    saturday?: {
        start: string;
        end: string;
    };
    sunday?: {
        start: string;
        end: string;
    };
}
export interface IAppointment {
    _id: string;
    patientId: string | IUser;
    doctorId: string | IUser;
    doctorProfileId: string;
    date: string;
    startTime: string;
    endTime: string;
    status: AppointmentStatus;
    symptoms: string;
    preVisitSummary?: IPreVisitSummary;
    postVisitNotes?: string;
    postVisitSummary?: IPostVisitSummary;
    googleCalendarEventId?: string;
    cancellationReason?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface IPreVisitSummary {
    urgencyLevel: UrgencyLevel;
    chiefComplaint: string;
    suggestedQuestions: string[];
    rawResponse: string;
}
export interface IPostVisitSummary {
    diagnosis: string;
    medicationSchedule: string;
    followUpSteps: string;
    rawResponse: string;
}
export interface INotification {
    _id: string;
    userId: string;
    type: 'email';
    channel: 'booking_confirmation' | 'reminder' | 'cancellation' | 'leave_notification' | 'medication_reminder';
    recipientEmail: string;
    recipientName: string;
    subject: string;
    body: string;
    status: NotificationStatus;
    retryCount: number;
    maxRetries: number;
    errorMessage?: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface IMedicationReminder {
    _id: string;
    appointmentId: string;
    patientId: string;
    doctorId: string;
    medicationName: string;
    dosage: string;
    frequency: string;
    startDate: Date;
    endDate: Date;
    active: boolean;
    createdAt: Date;
}
export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: UserRole;
        name: string;
    };
}
export interface SlotInfo {
    date: string;
    startTime: string;
    endTime: string;
    available: boolean;
}
//# sourceMappingURL=index.d.ts.map