import mongoose, { Document } from 'mongoose';
export interface IWorkingHoursSubDoc {
    start: string;
    end: string;
}
export interface IDoctorProfileDocument extends Document {
    userId: mongoose.Types.ObjectId;
    specialization: string;
    qualification: string;
    experience: number;
    workingHours: {
        monday?: IWorkingHoursSubDoc;
        tuesday?: IWorkingHoursSubDoc;
        wednesday?: IWorkingHoursSubDoc;
        thursday?: IWorkingHoursSubDoc;
        friday?: IWorkingHoursSubDoc;
        saturday?: IWorkingHoursSubDoc;
        sunday?: IWorkingHoursSubDoc;
    };
    slotDuration: number;
    leaveDays: string[];
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IDoctorProfileDocument, {}, {}, {}, mongoose.Document<unknown, {}, IDoctorProfileDocument, {}, {}> & IDoctorProfileDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=DoctorProfile.d.ts.map