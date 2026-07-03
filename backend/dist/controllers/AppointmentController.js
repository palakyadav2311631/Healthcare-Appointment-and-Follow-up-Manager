"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appointmentController = exports.AppointmentController = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Appointment_1 = __importDefault(require("../models/Appointment"));
const DoctorProfile_1 = __importDefault(require("../models/DoctorProfile"));
const User_1 = __importDefault(require("../models/User"));
const types_1 = require("../types");
const SlotService_1 = require("../services/SlotService");
const LLMService_1 = require("../services/LLMService");
const CalendarService_1 = require("../services/CalendarService");
const EmailService_1 = require("../services/EmailService");
class AppointmentController {
    async bookAppointment(req, res) {
        const session = await mongoose_1.default.startSession();
        session.startTransaction();
        try {
            const { doctorId, date, startTime, endTime, symptoms } = req.body;
            const patientId = req.user?.id;
            if (!doctorId || !date || !startTime || !endTime || !symptoms) {
                res.status(400).json({ message: 'Missing required fields' });
                return;
            }
            const doctorProfile = await DoctorProfile_1.default.findOne({ userId: doctorId }).session(session);
            if (!doctorProfile) {
                res.status(404).json({ message: 'Doctor profile not found' });
                await session.abortTransaction();
                session.endSession();
                return;
            }
            if (doctorProfile.leaveDays.includes(date)) {
                res.status(400).json({ message: 'Doctor is on leave on this date' });
                await session.abortTransaction();
                session.endSession();
                return;
            }
            const isAvailable = await SlotService_1.slotService.isSlotAvailable(doctorId, date, startTime, endTime);
            if (!isAvailable) {
                res.status(409).json({ message: 'This slot is already booked. Please choose another.' });
                await session.abortTransaction();
                session.endSession();
                return;
            }
            const appointment = await Appointment_1.default.create([{
                    patientId,
                    doctorId,
                    doctorProfileId: doctorProfile._id,
                    date,
                    startTime,
                    endTime,
                    symptoms,
                    status: types_1.AppointmentStatus.SCHEDULED,
                }], { session });
            const llmResult = await (0, LLMService_1.generatePreVisitSummary)(symptoms);
            if (llmResult.success && llmResult.data) {
                await Appointment_1.default.findByIdAndUpdate(appointment[0]._id, { preVisitSummary: llmResult.data }, { session });
            }
            await session.commitTransaction();
            session.endSession();
            const patient = await User_1.default.findById(patientId);
            const doctor = await User_1.default.findById(doctorId);
            if (patient && doctor) {
                const patientEmail = (0, EmailService_1.generateBookingConfirmationEmail)(patient.name, doctor.name, date, startTime, endTime, doctorProfile.specialization);
                await (0, EmailService_1.createAndSendNotification)(patientId, 'booking_confirmation', patient.email, patient.name, patientEmail.subject, patientEmail.body);
                const doctorSubject = `New Appointment - ${patient.name} on ${date} at ${startTime}`;
                const doctorBody = `
          <h2>New Appointment Booked</h2>
          <p>Dear Dr. ${doctor.name},</p>
          <p>A new appointment has been booked by <strong>${patient.name}</strong>.</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${startTime} - ${endTime}</p>
          <p><strong>Symptoms:</strong> ${symptoms}</p>
        `;
                await (0, EmailService_1.createAndSendNotification)(doctorId, 'booking_confirmation', doctor.email, doctor.name, doctorSubject, doctorBody);
            }
            const calendarResult = await (0, CalendarService_1.createCalendarEvent)({
                summary: `Appointment: ${patient?.name} with Dr. ${doctor?.name}`,
                description: `Symptoms: ${symptoms}`,
                startTime,
                endTime,
                date,
                attendeeEmails: [patient?.email, doctor?.email].filter(Boolean),
            });
            if (calendarResult.success && calendarResult.eventId) {
                await Appointment_1.default.findByIdAndUpdate(appointment[0]._id, {
                    googleCalendarEventId: calendarResult.eventId,
                });
            }
            const finalAppointment = await Appointment_1.default.findById(appointment[0]._id)
                .populate('patientId', 'name email phone')
                .populate('doctorId', 'name email');
            res.status(201).json({
                message: 'Appointment booked successfully',
                appointment: finalAppointment,
                preVisitSummary: llmResult.data || null,
                llmWarning: !llmResult.success ? llmResult.error : undefined,
                calendarWarning: !calendarResult.success ? calendarResult.error : undefined,
            });
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            console.error('Book appointment error:', error);
            res.status(500).json({ message: 'Failed to book appointment', error: error.message });
        }
    }
    async getMyAppointments(req, res) {
        try {
            const { status, date } = req.query;
            const filter = { patientId: req.user?.id };
            if (status)
                filter.status = status;
            if (date)
                filter.date = String(date);
            const appointments = await Appointment_1.default.find(filter)
                .populate({
                path: 'doctorId',
                select: 'name email',
            })
                .populate('doctorProfileId', 'specialization')
                .sort({ date: -1, startTime: -1 });
            res.json({ appointments });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
        }
    }
    async getAppointmentById(req, res) {
        try {
            const appointment = await Appointment_1.default.findById(req.params.id)
                .populate('patientId', 'name email phone')
                .populate('doctorId', 'name email')
                .populate('doctorProfileId', 'specialization qualification');
            if (!appointment) {
                res.status(404).json({ message: 'Appointment not found' });
                return;
            }
            const userId = req.user?.id;
            const isPatient = appointment.patientId._id.toString() === userId;
            const isDoctor = appointment.doctorId._id.toString() === userId;
            const isAdmin = req.user?.role === types_1.UserRole.ADMIN;
            if (!isPatient && !isDoctor && !isAdmin) {
                res.status(403).json({ message: 'Access denied' });
                return;
            }
            res.json({ appointment });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch appointment', error: error.message });
        }
    }
    async cancelAppointment(req, res) {
        try {
            const { id } = req.params;
            const { reason } = req.body;
            const appointment = await Appointment_1.default.findById(id)
                .populate('patientId', 'name email')
                .populate('doctorId', 'name email');
            if (!appointment) {
                res.status(404).json({ message: 'Appointment not found' });
                return;
            }
            const userId = req.user?.id;
            const isPatient = appointment.patientId._id.toString() === userId;
            const isDoctor = appointment.doctorId._id.toString() === userId;
            const isAdmin = req.user?.role === types_1.UserRole.ADMIN;
            if (!isPatient && !isDoctor && !isAdmin) {
                res.status(403).json({ message: 'Access denied' });
                return;
            }
            if (appointment.status === types_1.AppointmentStatus.CANCELLED) {
                res.status(400).json({ message: 'Appointment is already cancelled' });
                return;
            }
            if (appointment.status === types_1.AppointmentStatus.COMPLETED) {
                res.status(400).json({ message: 'Cannot cancel a completed appointment' });
                return;
            }
            appointment.status = types_1.AppointmentStatus.CANCELLED;
            appointment.cancellationReason = reason || '';
            await appointment.save();
            const patient = appointment.patientId;
            const doctor = appointment.doctorId;
            const patientEmail = (0, EmailService_1.generateCancellationEmail)(patient.name, doctor.name, appointment.date, appointment.startTime, 'patient');
            await (0, EmailService_1.createAndSendNotification)(patient._id.toString(), 'cancellation', patient.email, patient.name, patientEmail.subject, patientEmail.body);
            const doctorEmail = (0, EmailService_1.generateCancellationEmail)(doctor.name, doctor.name, appointment.date, appointment.startTime, 'doctor');
            await (0, EmailService_1.createAndSendNotification)(doctor._id.toString(), 'cancellation', doctor.email, doctor.name, doctorEmail.subject, doctorEmail.body);
            if (appointment.googleCalendarEventId) {
                await (0, CalendarService_1.deleteCalendarEvent)(appointment.googleCalendarEventId);
            }
            res.json({ message: 'Appointment cancelled', appointment });
        }
        catch (error) {
            console.error('Cancel appointment error:', error);
            res.status(500).json({ message: 'Failed to cancel appointment', error: error.message });
        }
    }
}
exports.AppointmentController = AppointmentController;
exports.appointmentController = new AppointmentController();
//# sourceMappingURL=AppointmentController.js.map