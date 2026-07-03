"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const workingHoursSchema = new mongoose_1.Schema({
    start: { type: String, required: true },
    end: { type: String, required: true },
}, { _id: false });
const doctorProfileSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, { timestamps: true });
exports.default = mongoose_1.default.model('DoctorProfile', doctorProfileSchema);
//# sourceMappingURL=DoctorProfile.js.map