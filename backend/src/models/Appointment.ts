import mongoose, { Schema, Document } from 'mongoose';
import { AppointmentStatus, UrgencyLevel } from '../types';

export interface IPreVisitSummarySubDoc {
  urgencyLevel: string;
  chiefComplaint: string;
  suggestedQuestions: string[];
  rawResponse: string;
}

export interface IPostVisitSummarySubDoc {
  diagnosis: string;
  medicationSchedule: string;
  followUpSteps: string;
  rawResponse: string;
}

export interface IAppointmentDocument extends Document {
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  doctorProfileId: mongoose.Types.ObjectId;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  symptoms: string;
  preVisitSummary?: IPreVisitSummarySubDoc;
  postVisitNotes?: string;
  postVisitSummary?: IPostVisitSummarySubDoc;
  googleCalendarEventId?: string;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointmentDocument>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    doctorProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'DoctorProfile',
      required: true,
    },
    date: {
      type: String,
      required: [true, 'Date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    status: {
      type: String,
      enum: Object.values(AppointmentStatus),
      default: AppointmentStatus.SCHEDULED,
    },
    symptoms: {
      type: String,
      required: [true, 'Symptoms are required'],
    },
    preVisitSummary: {
      urgencyLevel: { type: String, enum: Object.values(UrgencyLevel) },
      chiefComplaint: String,
      suggestedQuestions: [String],
      rawResponse: String,
    },
    postVisitNotes: {
      type: String,
    },
    postVisitSummary: {
      diagnosis: String,
      medicationSchedule: String,
      followUpSteps: String,
      rawResponse: String,
    },
    googleCalendarEventId: {
      type: String,
    },
    cancellationReason: {
      type: String,
    },
  },
  { timestamps: true }
);

appointmentSchema.index({ doctorId: 1, date: 1, startTime: 1 }, { unique: true });
appointmentSchema.index({ patientId: 1, date: -1 });
appointmentSchema.index({ doctorId: 1, date: -1 });
appointmentSchema.index({ status: 1 });

export default mongoose.model<IAppointmentDocument>('Appointment', appointmentSchema);
