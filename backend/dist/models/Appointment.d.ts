import mongoose, { Document } from 'mongoose';
import { AppointmentStatus } from '../types';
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
declare const _default: mongoose.Model<IAppointmentDocument, {}, {}, {}, mongoose.Document<unknown, {}, IAppointmentDocument, {}, {}> & IAppointmentDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Appointment.d.ts.map