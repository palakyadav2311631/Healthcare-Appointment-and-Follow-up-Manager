"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.doctorController = exports.DoctorController = void 0;
const DoctorProfile_1 = __importDefault(require("../models/DoctorProfile"));
const Appointment_1 = __importDefault(require("../models/Appointment"));
const types_1 = require("../types");
const SlotService_1 = require("../services/SlotService");
const LLMService_1 = require("../services/LLMService");
class DoctorController {
    async listDoctors(req, res) {
        try {
            const { specialization, search } = req.query;
            const filter = {};
            if (specialization)
                filter.specialization = { $regex: specialization, $options: 'i' };
            const profiles = await DoctorProfile_1.default.find(filter).populate('userId', 'name email phone');
            const doctors = profiles
                .filter((p) => p.userId && p.userId.name)
                .map((p) => ({
                id: p._id,
                userId: p.userId._id,
                name: p.userId.name,
                email: p.userId.email,
                phone: p.userId.phone,
                specialization: p.specialization,
                qualification: p.qualification,
                experience: p.experience,
                workingHours: p.workingHours,
                slotDuration: p.slotDuration,
            }));
            if (search) {
                const term = String(search).toLowerCase();
                res.json({
                    doctors: doctors.filter((d) => d.name.toLowerCase().includes(term) ||
                        d.specialization.toLowerCase().includes(term)),
                });
                return;
            }
            res.json({ doctors });
        }
        catch (error) {
            console.error('List doctors error:', error);
            res.status(500).json({ message: 'Failed to fetch doctors', error: error.message });
        }
    }
    async getDoctorProfile(req, res) {
        try {
            const { id } = req.params;
            const profile = await DoctorProfile_1.default.findById(id).populate('userId', 'name email phone');
            if (!profile) {
                res.status(404).json({ message: 'Doctor not found' });
                return;
            }
            res.json({ doctor: profile });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch doctor', error: error.message });
        }
    }
    async getMyProfile(req, res) {
        try {
            const profile = await DoctorProfile_1.default.findOne({ userId: req.user?.id }).populate('userId', 'name email phone');
            if (!profile) {
                res.status(404).json({ message: 'Doctor profile not found. Contact admin.' });
                return;
            }
            res.json({ doctor: profile });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch profile', error: error.message });
        }
    }
    async getAvailableSlots(req, res) {
        try {
            const { doctorId, date } = req.query;
            if (!doctorId || !date) {
                res.status(400).json({ message: 'doctorId and date are required' });
                return;
            }
            const slots = await SlotService_1.slotService.getAvailableSlots(String(doctorId), String(date));
            res.json({ slots });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch slots', error: error.message });
        }
    }
    async getMyAppointments(req, res) {
        try {
            const { status, date } = req.query;
            const filter = { doctorId: req.user?.id };
            if (status)
                filter.status = status;
            if (date)
                filter.date = String(date);
            const appointments = await Appointment_1.default.find(filter)
                .populate('patientId', 'name email phone')
                .sort({ date: -1, startTime: -1 });
            res.json({ appointments });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
        }
    }
    async submitPostVisitNotes(req, res) {
        try {
            const { appointmentId, notes, prescription } = req.body;
            const appointment = await Appointment_1.default.findById(appointmentId);
            if (!appointment) {
                res.status(404).json({ message: 'Appointment not found' });
                return;
            }
            if (appointment.doctorId.toString() !== req.user?.id) {
                res.status(403).json({ message: 'Not your appointment' });
                return;
            }
            appointment.postVisitNotes = notes;
            appointment.status = types_1.AppointmentStatus.COMPLETED;
            const summaryResult = await (0, LLMService_1.generatePostVisitSummary)(notes);
            if (summaryResult.success && summaryResult.data) {
                appointment.postVisitSummary = {
                    diagnosis: summaryResult.data.diagnosis,
                    medicationSchedule: summaryResult.data.medicationSchedule,
                    followUpSteps: summaryResult.data.followUpSteps,
                    rawResponse: summaryResult.data.rawResponse,
                };
            }
            await appointment.save();
            if (prescription && prescription.medications) {
                const MedicationReminder = require('../models/MedicationReminder').default;
                for (const med of prescription.medications) {
                    await MedicationReminder.create({
                        appointmentId: appointment._id,
                        patientId: appointment.patientId,
                        doctorId: appointment.doctorId,
                        medicationName: med.name,
                        dosage: med.dosage,
                        frequency: med.frequency,
                        startDate: new Date(),
                        endDate: med.endDate ? new Date(med.endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                        schedule: med.times || [],
                    });
                }
            }
            res.json({
                message: 'Post-visit notes submitted',
                appointment,
            });
        }
        catch (error) {
            console.error('Post-visit error:', error);
            res.status(500).json({ message: 'Failed to submit post-visit notes', error: error.message });
        }
    }
    async getSpecializations(req, res) {
        try {
            const specializations = await DoctorProfile_1.default.distinct('specialization');
            res.json({ specializations });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch specializations', error: error.message });
        }
    }
}
exports.DoctorController = DoctorController;
exports.doctorController = new DoctorController();
//# sourceMappingURL=DoctorController.js.map