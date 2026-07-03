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
const types_1 = require("../types");
const appointmentSchema = new mongoose_1.Schema({
    patientId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    doctorId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    doctorProfileId: {
        type: mongoose_1.Schema.Types.ObjectId,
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
        enum: Object.values(types_1.AppointmentStatus),
        default: types_1.AppointmentStatus.SCHEDULED,
    },
    symptoms: {
        type: String,
        required: [true, 'Symptoms are required'],
    },
    preVisitSummary: {
        urgencyLevel: { type: String, enum: Object.values(types_1.UrgencyLevel) },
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
}, { timestamps: true });
appointmentSchema.index({ doctorId: 1, date: 1, startTime: 1 }, { unique: true });
appointmentSchema.index({ patientId: 1, date: -1 });
appointmentSchema.index({ doctorId: 1, date: -1 });
appointmentSchema.index({ status: 1 });
exports.default = mongoose_1.default.model('Appointment', appointmentSchema);
//# sourceMappingURL=Appointment.js.map