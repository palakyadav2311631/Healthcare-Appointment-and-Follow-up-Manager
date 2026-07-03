"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminController = exports.AdminController = void 0;
const User_1 = __importDefault(require("../models/User"));
const DoctorProfile_1 = __importDefault(require("../models/DoctorProfile"));
const Appointment_1 = __importDefault(require("../models/Appointment"));
const types_1 = require("../types");
const EmailService_1 = require("../services/EmailService");
class AdminController {
    async createDoctor(req, res) {
        try {
            const { name, email, password, phone, specialization, qualification, experience, workingHours, slotDuration, } = req.body;
            const existingUser = await User_1.default.findOne({ email });
            if (existingUser) {
                res.status(400).json({ message: 'User with this email already exists' });
                return;
            }
            const user = await User_1.default.create({
                name,
                email,
                password: password || 'doctor123',
                role: types_1.UserRole.DOCTOR,
                phone,
            });
            const profile = await DoctorProfile_1.default.create({
                userId: user._id,
                specialization,
                qualification,
                experience: experience || 0,
                workingHours: workingHours || {},
                slotDuration: slotDuration || 30,
            });
            res.status(201).json({
                message: 'Doctor created successfully',
                doctor: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    profile,
                },
            });
        }
        catch (error) {
            console.error('Create doctor error:', error);
            res.status(500).json({ message: 'Failed to create doctor', error: error.message });
        }
    }
    async updateDoctor(req, res) {
        try {
            const { id } = req.params;
            const { name, email, phone, specialization, qualification, experience, workingHours, slotDuration, leaveDays, } = req.body;
            if (name || email || phone) {
                const updateData = {};
                if (name)
                    updateData.name = name;
                if (email)
                    updateData.email = email;
                if (phone)
                    updateData.phone = phone;
                await User_1.default.findByIdAndUpdate(id, updateData);
            }
            const profileUpdate = {};
            if (specialization)
                profileUpdate.specialization = specialization;
            if (qualification)
                profileUpdate.qualification = qualification;
            if (experience !== undefined)
                profileUpdate.experience = experience;
            if (workingHours)
                profileUpdate.workingHours = workingHours;
            if (slotDuration)
                profileUpdate.slotDuration = slotDuration;
            const profile = await DoctorProfile_1.default.findOneAndUpdate({ userId: id }, { $set: profileUpdate }, { new: true });
            if (leaveDays) {
                const newLeaveDays = leaveDays.filter((d) => !profile?.leaveDays.includes(d));
                await DoctorProfile_1.default.findOneAndUpdate({ userId: id }, { $push: { leaveDays: { $each: newLeaveDays } } });
                for (const leaveDate of newLeaveDays) {
                    await this.handleDoctorLeave(leaveDate, id);
                }
            }
            const updatedUser = await User_1.default.findById(id);
            const updatedProfile = await DoctorProfile_1.default.findOne({ userId: id });
            res.json({
                message: 'Doctor updated successfully',
                doctor: { ...updatedUser?.toObject(), profile: updatedProfile },
            });
        }
        catch (error) {
            console.error('Update doctor error:', error);
            res.status(500).json({ message: 'Failed to update doctor', error: error.message });
        }
    }
    async deleteDoctor(req, res) {
        try {
            const { id } = req.params;
            const activeAppointments = await Appointment_1.default.countDocuments({
                doctorId: id,
                status: { $in: [types_1.AppointmentStatus.SCHEDULED, types_1.AppointmentStatus.CONFIRMED] },
            });
            if (activeAppointments > 0) {
                res.status(400).json({
                    message: `Doctor has ${activeAppointments} active appointment(s). Cancel them first.`,
                });
                return;
            }
            await DoctorProfile_1.default.findOneAndDelete({ userId: id });
            await User_1.default.findByIdAndDelete(id);
            res.json({ message: 'Doctor deleted successfully' });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to delete doctor', error: error.message });
        }
    }
    async listDoctors(req, res) {
        try {
            const profiles = await DoctorProfile_1.default.find()
                .populate('userId', 'name email phone')
                .sort({ createdAt: -1 });
            const doctors = profiles
                .filter((p) => p.userId)
                .map((p) => ({
                id: p.userId._id,
                name: p.userId.name,
                email: p.userId.email,
                phone: p.userId.phone,
                profileId: p._id,
                specialization: p.specialization,
                qualification: p.qualification,
                experience: p.experience,
                workingHours: p.workingHours,
                slotDuration: p.slotDuration,
                leaveDays: p.leaveDays,
                createdAt: p.createdAt,
            }));
            res.json({ doctors });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch doctors', error: error.message });
        }
    }
    async setDoctorLeave(req, res) {
        try {
            const { doctorId, leaveDays } = req.body;
            if (!Array.isArray(leaveDays) || leaveDays.length === 0) {
                res.status(400).json({ message: 'leaveDays must be a non-empty array of date strings' });
                return;
            }
            const profile = await DoctorProfile_1.default.findOne({ userId: doctorId });
            if (!profile) {
                res.status(404).json({ message: 'Doctor not found' });
                return;
            }
            const newLeaveDays = leaveDays.filter((d) => !profile.leaveDays.includes(d));
            const removedLeaveDays = profile.leaveDays.filter((d) => !leaveDays.includes(d));
            for (const date of newLeaveDays) {
                await this.handleDoctorLeave(date, doctorId);
            }
            profile.leaveDays = leaveDays;
            await profile.save();
            res.json({ message: 'Leave days updated', leaveDays: profile.leaveDays });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to update leave days', error: error.message });
        }
    }
    async getDashboardStats(req, res) {
        try {
            const totalPatients = await User_1.default.countDocuments({ role: types_1.UserRole.PATIENT });
            const totalDoctors = await User_1.default.countDocuments({ role: types_1.UserRole.DOCTOR });
            const totalAppointments = await Appointment_1.default.countDocuments();
            const todayAppointments = await Appointment_1.default.countDocuments({
                date: new Date().toISOString().split('T')[0],
            });
            const pendingAppointments = await Appointment_1.default.countDocuments({
                status: types_1.AppointmentStatus.SCHEDULED,
            });
            const completedAppointments = await Appointment_1.default.countDocuments({
                status: types_1.AppointmentStatus.COMPLETED,
            });
            const cancelledAppointments = await Appointment_1.default.countDocuments({
                status: types_1.AppointmentStatus.CANCELLED,
            });
            res.json({
                stats: {
                    totalPatients,
                    totalDoctors,
                    totalAppointments,
                    todayAppointments,
                    pendingAppointments,
                    completedAppointments,
                    cancelledAppointments,
                },
            });
        }
        catch (error) {
            res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
        }
    }
    async handleDoctorLeave(date, doctorId) {
        const appointments = await Appointment_1.default.find({
            doctorId,
            date,
            status: { $in: [types_1.AppointmentStatus.SCHEDULED, types_1.AppointmentStatus.CONFIRMED] },
        }).populate('patientId', 'name email');
        for (const apt of appointments) {
            apt.status = types_1.AppointmentStatus.CANCELLED;
            apt.cancellationReason = 'Doctor on leave';
            await apt.save();
            const patient = apt.patientId;
            if (patient && patient.email) {
                const doctor = await User_1.default.findById(doctorId);
                const emailContent = (0, EmailService_1.generateLeaveNotificationEmail)(patient.name, doctor?.name || 'Doctor', apt.date, apt.startTime);
                await (0, EmailService_1.createAndSendNotification)(patient._id.toString(), 'leave_notification', patient.email, patient.name, emailContent.subject, emailContent.body);
            }
        }
    }
}
exports.AdminController = AdminController;
exports.adminController = new AdminController();
//# sourceMappingURL=AdminController.js.map