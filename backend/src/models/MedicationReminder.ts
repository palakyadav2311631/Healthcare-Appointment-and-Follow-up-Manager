import mongoose, { Schema, Document } from 'mongoose';

export interface IMedicationReminderDocument extends Document {
  appointmentId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  medicationName: string;
  dosage: string;
  frequency: string;
  startDate: Date;
  endDate: Date;
  active: boolean;
  schedule: string[];
  lastSentAt?: Date;
  createdAt: Date;
}

const medicationReminderSchema = new Schema<IMedicationReminderDocument>(
  {
    appointmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
    },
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
    },
    medicationName: {
      type: String,
      required: [true, 'Medication name is required'],
    },
    dosage: {
      type: String,
      required: [true, 'Dosage is required'],
    },
    frequency: {
      type: String,
      required: [true, 'Frequency is required'],
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    schedule: {
      type: [String],
      default: [],
    },
    lastSentAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IMedicationReminderDocument>('MedicationReminder', medicationReminderSchema);
