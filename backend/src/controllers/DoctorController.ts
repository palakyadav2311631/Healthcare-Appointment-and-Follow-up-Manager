import { Response } from 'express';
import DoctorProfile from '../models/DoctorProfile';
import User from '../models/User';
import Appointment from '../models/Appointment';
import { AuthRequest, AppointmentStatus, UserRole } from '../types';
import { slotService } from '../services/SlotService';
import { generatePostVisitSummary } from '../services/LLMService';

export class DoctorController {
  async listDoctors(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { specialization, search } = req.query;

      const filter: any = {};
      if (specialization) filter.specialization = { $regex: specialization, $options: 'i' };

      const profiles = await DoctorProfile.find(filter).populate('userId', 'name email phone');

      const doctors = profiles
        .filter((p) => p.userId && (p.userId as any).name)
        .map((p) => ({
          id: p._id,
          userId: (p.userId as any)._id,
          name: (p.userId as any).name,
          email: (p.userId as any).email,
          phone: (p.userId as any).phone,
          specialization: p.specialization,
          qualification: p.qualification,
          experience: p.experience,
          workingHours: p.workingHours,
          slotDuration: p.slotDuration,
        }));

      if (search) {
        const term = String(search).toLowerCase();
        res.json({
          doctors: doctors.filter(
            (d) =>
              d.name.toLowerCase().includes(term) ||
              d.specialization.toLowerCase().includes(term)
          ),
        });
        return;
      }

      res.json({ doctors });
    } catch (error: any) {
      console.error('List doctors error:', error);
      res.status(500).json({ message: 'Failed to fetch doctors', error: error.message });
    }
  }

  async getDoctorProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const profile = await DoctorProfile.findById(id).populate('userId', 'name email phone');

      if (!profile) {
        res.status(404).json({ message: 'Doctor not found' });
        return;
      }

      res.json({ doctor: profile });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch doctor', error: error.message });
    }
  }

  async getMyProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const profile = await DoctorProfile.findOne({ userId: req.user?.id }).populate(
        'userId',
        'name email phone'
      );

      if (!profile) {
        res.status(404).json({ message: 'Doctor profile not found. Contact admin.' });
        return;
      }

      res.json({ doctor: profile });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch profile', error: error.message });
    }
  }

  async getAvailableSlots(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { doctorId, date } = req.query;

      if (!doctorId || !date) {
        res.status(400).json({ message: 'doctorId and date are required' });
        return;
      }

      const slots = await slotService.getAvailableSlots(String(doctorId), String(date));
      res.json({ slots });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch slots', error: error.message });
    }
  }

  async getMyAppointments(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { status, date } = req.query;
      const filter: any = { doctorId: req.user?.id };

      if (status) filter.status = status;
      if (date) filter.date = String(date);

      const appointments = await Appointment.find(filter)
        .populate('patientId', 'name email phone')
        .sort({ date: -1, startTime: -1 });

      res.json({ appointments });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
    }
  }

  async submitPostVisitNotes(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { appointmentId, notes, prescription } = req.body;

      const appointment = await Appointment.findById(appointmentId);
      if (!appointment) {
        res.status(404).json({ message: 'Appointment not found' });
        return;
      }

      if (appointment.doctorId.toString() !== req.user?.id) {
        res.status(403).json({ message: 'Not your appointment' });
        return;
      }

      appointment.postVisitNotes = notes;
      appointment.status = AppointmentStatus.COMPLETED;

      const summaryResult = await generatePostVisitSummary(notes);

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
    } catch (error: any) {
      console.error('Post-visit error:', error);
      res.status(500).json({ message: 'Failed to submit post-visit notes', error: error.message });
    }
  }

  async getSpecializations(req: AuthRequest, res: Response): Promise<void> {
    try {
      const specializations = await DoctorProfile.distinct('specialization');
      res.json({ specializations });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch specializations', error: error.message });
    }
  }
}

export const doctorController = new DoctorController();
