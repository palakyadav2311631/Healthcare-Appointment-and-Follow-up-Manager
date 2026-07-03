import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IMedicationReminderDocument, {}, {}, {}, mongoose.Document<unknown, {}, IMedicationReminderDocument, {}, {}> & IMedicationReminderDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=MedicationReminder.d.ts.map