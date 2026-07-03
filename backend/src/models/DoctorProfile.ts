import mongoose, { Schema, Document } from 'mongoose';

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

const workingHoursSchema = new Schema(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false }
);

const doctorProfileSchema = new Schema<IDoctorProfileDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
      trim: true,
    },
    experience: {
      type: Number,
      required: [true, 'Experience is required'],
      min: 0,
    },
    workingHours: {
      monday: workingHoursSchema,
      tuesday: workingHoursSchema,
      wednesday: workingHoursSchema,
      thursday: workingHoursSchema,
      friday: workingHoursSchema,
      saturday: workingHoursSchema,
      sunday: workingHoursSchema,
    },
    slotDuration: {
      type: Number,
      required: [true, 'Slot duration is required'],
      min: 15,
      default: 30,
    },
    leaveDays: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model<IDoctorProfileDocument>('DoctorProfile', doctorProfileSchema);
