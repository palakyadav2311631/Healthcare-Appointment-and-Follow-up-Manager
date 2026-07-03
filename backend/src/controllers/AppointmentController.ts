import { Response } from 'express';
import Appointment from '../models/Appointment';
import DoctorProfile from '../models/DoctorProfile';
import User from '../models/User';
import { AuthRequest, AppointmentStatus, UserRole } from '../types';
import { slotService } from '../services/SlotService';
import { generatePreVisitSummary } from '../services/LLMService';
import { createCalendarEvent, deleteCalendarEvent } from '../services/CalendarService';
import {
  createAndSendNotification,
  generateBookingConfirmationEmail,
  generateCancellationEmail,
} from '../services/EmailService';

export class AppointmentController {
  async bookAppointment(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { doctorId, date, startTime, endTime, symptoms } = req.body;
      const patientId = req.user?.id;

      if (!doctorId || !date || !startTime || !endTime || !symptoms) {
        res.status(400).json({ message: 'Missing required fields' });
        return;
      }

      const doctorProfile = await DoctorProfile.findOne({ userId: doctorId });
      if (!doctorProfile) {
        res.status(404).json({ message: 'Doctor profile not found' });
        return;
      }

      if (doctorProfile.leaveDays.includes(date)) {
        res.status(400).json({ message: 'Doctor is on leave on this date' });
        return;
      }

      const isAvailable = await slotService.isSlotAvailable(doctorId, date, startTime, endTime);
      if (!isAvailable) {
        res.status(409).json({ message: 'This slot is already booked. Please choose another.' });
        return;
      }

      const appointment = await Appointment.create({
        patientId,
        doctorId,
        doctorProfileId: doctorProfile._id,
        date,
        startTime,
        endTime,
        symptoms,
        status: AppointmentStatus.SCHEDULED,
      });

      const llmResult = await generatePreVisitSummary(symptoms);

      if (llmResult.success && llmResult.data) {
        appointment.preVisitSummary = llmResult.data;
        await appointment.save();
      }

      const patient = await User.findById(patientId);
      const doctor = await User.findById(doctorId);

      if (patient && doctor) {
        const patientEmail = generateBookingConfirmationEmail(
          patient.name,
          doctor.name,
          date,
          startTime,
          endTime,
          doctorProfile.specialization
        );
        await createAndSendNotification(
          patientId!,
          'booking_confirmation',
          patient.email,
          patient.name,
          patientEmail.subject,
          patientEmail.body
        );

        const doctorSubject = `New Appointment - ${patient.name} on ${date} at ${startTime}`;
        const doctorBody = `
          <h2>New Appointment Booked</h2>
          <p>Dear Dr. ${doctor.name},</p>
          <p>A new appointment has been booked by <strong>${patient.name}</strong>.</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${startTime} - ${endTime}</p>
          <p><strong>Symptoms:</strong> ${symptoms}</p>
        `;
        await createAndSendNotification(
          doctorId,
          'booking_confirmation',
          doctor.email,
          doctor.name,
          doctorSubject,
          doctorBody
        );
      }

      const calendarResult = await createCalendarEvent({
        summary: `Appointment: ${patient?.name} with Dr. ${doctor?.name}`,
        description: `Symptoms: ${symptoms}`,
        startTime,
        endTime,
        date,
        attendeeEmails: [patient?.email, doctor?.email].filter(Boolean) as string[],
      });

      if (calendarResult.success && calendarResult.eventId) {
        appointment.googleCalendarEventId = calendarResult.eventId;
        await appointment.save();
      }

      const finalAppointment = await Appointment.findById(appointment._id)
        .populate('patientId', 'name email phone')
        .populate('doctorId', 'name email');

      res.status(201).json({
        message: 'Appointment booked successfully',
        appointment: finalAppointment,
        preVisitSummary: llmResult.data || null,
        llmWarning: !llmResult.success ? llmResult.error : undefined,
        calendarWarning: !calendarResult.success ? calendarResult.error : undefined,
      });
    } catch (error: any) {
      console.error('Book appointment error:', error.message);
      if (error.code === 11000) {
        res.status(409).json({ message: 'This slot was just booked. Please choose another.' });
        return;
      }
      res.status(500).json({ message: 'Failed to book appointment', error: error.message });
    }
  }

  async getMyAppointments(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { status, date } = req.query;
      const filter: any = { patientId: req.user?.id };

      if (status) filter.status = status;
      if (date) filter.date = String(date);

      const appointments = await Appointment.find(filter)
        .populate({
          path: 'doctorId',
          select: 'name email',
        })
        .populate('doctorProfileId', 'specialization')
        .sort({ date: -1, startTime: -1 });

      res.json({ appointments });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
    }
  }

  async getAppointmentById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const appointment = await Appointment.findById(req.params.id)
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
      const isAdmin = req.user?.role === UserRole.ADMIN;

      if (!isPatient && !isDoctor && !isAdmin) {
        res.status(403).json({ message: 'Access denied' });
        return;
      }

      res.json({ appointment });
    } catch (error: any) {
      res.status(500).json({ message: 'Failed to fetch appointment', error: error.message });
    }
  }

  async cancelAppointment(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const appointment = await Appointment.findById(id)
        .populate('patientId', 'name email')
        .populate('doctorId', 'name email');

      if (!appointment) {
        res.status(404).json({ message: 'Appointment not found' });
        return;
      }

      const userId = req.user?.id;
      const isPatient = appointment.patientId._id.toString() === userId;
      const isDoctor = appointment.doctorId._id.toString() === userId;
      const isAdmin = req.user?.role === UserRole.ADMIN;

      if (!isPatient && !isDoctor && !isAdmin) {
        res.status(403).json({ message: 'Access denied' });
        return;
      }

      if (appointment.status === AppointmentStatus.CANCELLED) {
        res.status(400).json({ message: 'Appointment is already cancelled' });
        return;
      }

      if (appointment.status === AppointmentStatus.COMPLETED) {
        res.status(400).json({ message: 'Cannot cancel a completed appointment' });
        return;
      }

      appointment.status = AppointmentStatus.CANCELLED;
      appointment.cancellationReason = reason || '';
      await appointment.save();

      const patient = appointment.patientId as any;
      const doctor = appointment.doctorId as any;

      const patientEmail = generateCancellationEmail(patient.name, doctor.name, appointment.date, appointment.startTime, 'patient');
      await createAndSendNotification(
        patient._id.toString(),
        'cancellation',
        patient.email,
        patient.name,
        patientEmail.subject,
        patientEmail.body
      );

      const doctorEmail = generateCancellationEmail(doctor.name, doctor.name, appointment.date, appointment.startTime, 'doctor');
      await createAndSendNotification(
        doctor._id.toString(),
        'cancellation',
        doctor.email,
        doctor.name,
        doctorEmail.subject,
        doctorEmail.body
      );

      if (appointment.googleCalendarEventId) {
        await deleteCalendarEvent(appointment.googleCalendarEventId);
      }

      res.json({ message: 'Appointment cancelled', appointment });
    } catch (error: any) {
      console.error('Cancel appointment error:', error);
      res.status(500).json({ message: 'Failed to cancel appointment', error: error.message });
    }
  }
}

export const appointmentController = new AppointmentController();
