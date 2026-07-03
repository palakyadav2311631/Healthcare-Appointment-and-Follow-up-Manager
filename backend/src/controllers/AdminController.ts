import { Response } from 'express';
import User from '../models/User';
import DoctorProfile from '../models/DoctorProfile';
import Appointment from '../models/Appointment';
import { AuthRequest, UserRole, AppointmentStatus } from '../types';
import { createAndSendNotification, generateLeaveNotificationEmail } from '../services/EmailService';

export class AdminController {
  async createDoctor(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        name, email, password, phone,
        specialization, qualification, experience,
        workingHours, slotDuration,
      } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        res.status(400).json({ message: 'User with this email already exists' });
        return;
      }

      const user = await User.create({
        name,
        email,
        password: password || 'doctor123',
        role: UserRole.DOCTOR,
        phone,
      });

      const profile = await DoctorProfile.create({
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
    } catch (error: any) {
      console.error('Create doctor error:', error);
      res.status(500).json({ message: 'Failed to create doctor', error: error.message });
    }
  }

  async updateDoctor(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const {
        name, email, phone,
        specialization, qualification, experience,
        workingHours, slotDuration, leaveDays,
      } = req.body;

      if (name || email || phone) {
        const updateData: any = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (phone) updateData.phone = phone;
        await User.findByIdAndUpdate(id, updateData);
      }

      const profileUpdate: any = {};
      if (specialization) profileUpdate.specialization = specialization;
      if (qualification) profileUpdate.qualification = qualification;
      if (experience !== undefined) profileUpdate.experience = experience;
      if (workingHours) profileUpdate.workingHours = workingHours;
      if (slotDuration) profileUpdate.slotDuration = slotDuration;

      const profile = await DoctorProfile.findOneAndUpdate(
        { userId: id },
        { $set: profileUpdate },
        { new: true }
      );

      if (leaveDays) {
        const newLeaveDays = leaveDays.filter((d: string) => !profile?.leaveDays.includes(d));
        await DoctorProfile.findOneAndUpdate(
          { userId: id },
          { $push: { leaveDays: { $each: newLeaveDays } } }
        );

        for (const leaveDate of newLeaveDays) {
          await this.handleDoctorLeave(leaveDate, id);
        }
      }

      const updatedUser = await User.findById(id);
      const updatedProfile = await DoctorProfile.findOne({ userId: id });

      res.json({
        message: 'Doctor updated successfully',
        doctor: { ...updatedUser?.toObject(), profile: updatedProfile },
      });
    } catch (error: any) {
      console.error('Update doctor error:', error);
      res.status(500).json({ message: 'Failed to update doctor', error: error.message });
    }
  }

  async deleteDoctor(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const activeAppointments = await Appointment.countDocuments({
        doctorId: id,
        status: { $in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED] },
      });

      if (activeAppointments > 0) {
        res.status(400).json({
          message: `Doctor has ${activeAppointments} active appointment(s). Cancel them first.`,
        });
        return;
      }

      await DoctorProfile.findOneAndDelete({ userId: id });
      await User.findByIdAndDelete(id);

      res.json({ message: 'Doctor deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to delete doctor', error: error.message });
    }
  }

  async listDoctors(req: AuthRequest, res: Response): Promise<void> {
    try {
      const profiles = await DoctorProfile.find()
        .populate('userId', 'name email phone')
        .sort({ createdAt: -1 });

      const doctors = profiles
        .filter((p) => p.userId)
        .map((p) => ({
          id: (p.userId as any)._id,
          name: (p.userId as any).name,
          email: (p.userId as any).email,
          phone: (p.userId as any).phone,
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
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch doctors', error: error.message });
    }
  }

  async setDoctorLeave(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { doctorId, leaveDays } = req.body;

      if (!Array.isArray(leaveDays) || leaveDays.length === 0) {
        res.status(400).json({ message: 'leaveDays must be a non-empty array of date strings' });
        return;
      }

      const profile = await DoctorProfile.findOne({ userId: doctorId });
      if (!profile) {
        res.status(404).json({ message: 'Doctor not found' });
        return;
      }

      const newLeaveDays = leaveDays.filter((d: string) => !profile.leaveDays.includes(d));
      const removedLeaveDays = profile.leaveDays.filter((d: string) => !leaveDays.includes(d));

      for (const date of newLeaveDays) {
        await this.handleDoctorLeave(date, doctorId);
      }

      profile.leaveDays = leaveDays;
      await profile.save();

      res.json({ message: 'Leave days updated', leaveDays: profile.leaveDays });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to update leave days', error: error.message });
    }
  }

  async getDashboardStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const totalPatients = await User.countDocuments({ role: UserRole.PATIENT });
      const totalDoctors = await User.countDocuments({ role: UserRole.DOCTOR });
      const totalAppointments = await Appointment.countDocuments();
      const todayAppointments = await Appointment.countDocuments({
        date: new Date().toISOString().split('T')[0],
      });
      const pendingAppointments = await Appointment.countDocuments({
        status: AppointmentStatus.SCHEDULED,
      });
      const completedAppointments = await Appointment.countDocuments({
        status: AppointmentStatus.COMPLETED,
      });
      const cancelledAppointments = await Appointment.countDocuments({
        status: AppointmentStatus.CANCELLED,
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
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
    }
  }

  private async handleDoctorLeave(date: string, doctorId: string): Promise<void> {
    const appointments = await Appointment.find({
      doctorId,
      date,
      status: { $in: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED] },
    }).populate('patientId', 'name email');

    for (const apt of appointments) {
      apt.status = AppointmentStatus.CANCELLED;
      apt.cancellationReason = 'Doctor on leave';
      await apt.save();

      const patient = apt.patientId as any;
      if (patient && patient.email) {
        const doctor = await User.findById(doctorId);
        const emailContent = generateLeaveNotificationEmail(
          patient.name,
          doctor?.name || 'Doctor',
          apt.date,
          apt.startTime
        );
        await createAndSendNotification(
          patient._id.toString(),
          'leave_notification',
          patient.email,
          patient.name,
          emailContent.subject,
          emailContent.body
        );
      }
    }
  }
}

export const adminController = new AdminController();
