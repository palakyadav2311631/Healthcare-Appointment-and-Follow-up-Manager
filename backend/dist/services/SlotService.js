"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.slotService = exports.SlotService = void 0;
const DoctorProfile_1 = __importDefault(require("../models/DoctorProfile"));
const Appointment_1 = __importDefault(require("../models/Appointment"));
const types_1 = require("../types");
const DAYS_MAP = {
    sunday: 'sunday',
    monday: 'monday',
    tuesday: 'tuesday',
    wednesday: 'wednesday',
    thursday: 'thursday',
    friday: 'friday',
    saturday: 'saturday',
};
class SlotService {
    async getAvailableSlots(doctorId, date) {
        const doctorProfile = await DoctorProfile_1.default.findOne({ userId: doctorId });
        if (!doctorProfile)
            throw new Error('Doctor profile not found');
        const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
        const dayKey = DAYS_MAP[dayOfWeek];
        const workingHour = doctorProfile.workingHours[dayKey];
        if (!workingHour)
            return [];
        if (doctorProfile.leaveDays.includes(date))
            return [];
        const slotDuration = doctorProfile.slotDuration;
        const slots = this.generateTimeSlots(workingHour.start, workingHour.end, slotDuration);
        const bookedAppointments = await Appointment_1.default.find({
            doctorId,
            date,
            status: { $in: [types_1.AppointmentStatus.SCHEDULED, types_1.AppointmentStatus.CONFIRMED] },
        }).select('startTime endTime');
        const bookedTimes = new Set(bookedAppointments.map((apt) => `${apt.startTime}-${apt.endTime}`));
        return slots.map((slot) => ({
            ...slot,
            available: !bookedTimes.has(`${slot.startTime}-${slot.endTime}`),
        }));
    }
    async isSlotAvailable(doctorId, date, startTime, endTime, excludeAppointmentId) {
        const query = {
            doctorId,
            date,
            startTime,
            endTime,
            status: { $in: [types_1.AppointmentStatus.SCHEDULED, types_1.AppointmentStatus.CONFIRMED] },
        };
        if (excludeAppointmentId) {
            query._id = { $ne: excludeAppointmentId };
        }
        const existing = await Appointment_1.default.findOne(query);
        return !existing;
    }
    async holdSlot(doctorId, date, startTime, endTime, holdDurationMs = 600000) {
        const available = await this.isSlotAvailable(doctorId, date, startTime, endTime);
        if (!available)
            throw new Error('Slot is already booked');
        const expiresAt = new Date(Date.now() + holdDurationMs);
        return { held: true, expiresAt };
    }
    generateTimeSlots(start, end, duration) {
        const slots = [];
        const [startH, startM] = start.split(':').map(Number);
        const [endH, endM] = end.split(':').map(Number);
        let current = startH * 60 + startM;
        const endTotal = endH * 60 + endM;
        while (current + duration <= endTotal) {
            const slotStartH = Math.floor(current / 60);
            const slotStartM = current % 60;
            const slotEndH = Math.floor((current + duration) / 60);
            const slotEndM = (current + duration) % 60;
            slots.push({
                date: new Date().toISOString().split('T')[0],
                startTime: `${String(slotStartH).padStart(2, '0')}:${String(slotStartM).padStart(2, '0')}`,
                endTime: `${String(slotEndH).padStart(2, '0')}:${String(slotEndM).padStart(2, '0')}`,
                available: true,
            });
            current += duration;
        }
        return slots;
    }
}
exports.SlotService = SlotService;
exports.slotService = new SlotService();
//# sourceMappingURL=SlotService.js.map