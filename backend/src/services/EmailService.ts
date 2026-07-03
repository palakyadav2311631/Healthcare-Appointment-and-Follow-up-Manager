import nodemailer from 'nodemailer';
import env from '../config/env';
import Notification from '../models/Notification';
import { NotificationStatus } from '../types';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.EMAIL_HOST,
      port: env.EMAIL_PORT,
      secure: env.EMAIL_PORT === 465,
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

function isEmailConfigured(): boolean {
  return !!env.EMAIL_USER && !!env.EMAIL_PASS;
}

export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<{ success: boolean; error?: string }> {
  if (!isEmailConfigured()) {
    console.warn('Email not configured. Skipping send.');
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const t = getTransporter();
    await t.sendMail({
      from: `"Healthcare App" <${env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error: any) {
    console.error('Email send error:', error.message);
    return { success: false, error: error.message };
  }
}

export async function createAndSendNotification(
  userId: string,
  channel: 'booking_confirmation' | 'reminder' | 'cancellation' | 'leave_notification' | 'medication_reminder',
  recipientEmail: string,
  recipientName: string,
  subject: string,
  body: string
): Promise<void> {
  const notification = await Notification.create({
    userId,
    type: 'email',
    channel,
    recipientEmail,
    recipientName,
    subject,
    body,
    status: NotificationStatus.PENDING,
    maxRetries: 3,
  });

  const result = await sendEmail(recipientEmail, subject, body);

  if (result.success) {
    notification.status = NotificationStatus.SENT;
  } else {
    notification.status = NotificationStatus.FAILED;
    notification.errorMessage = result.error;
  }

  await notification.save();
}

export function generateBookingConfirmationEmail(
  patientName: string,
  doctorName: string,
  date: string,
  startTime: string,
  endTime: string,
  specialization: string
): { subject: string; body: string } {
  const subject = `Appointment Confirmed - Dr. ${doctorName} on ${date}`;
  const body = `
    <h2>Appointment Confirmed</h2>
    <p>Dear ${patientName},</p>
    <p>Your appointment has been confirmed with <strong>Dr. ${doctorName}</strong> (${specialization}).</p>
    <p><strong>Date:</strong> ${date}</p>
    <p><strong>Time:</strong> ${startTime} - ${endTime}</p>
    <p>Please arrive 10 minutes early. If you need to reschedule, please do so at least 24 hours in advance.</p>
    <br/>
    <p>Thank you,<br/>Healthcare Appointment Manager</p>
  `;
  return { subject, body };
}

export function generateReminderEmail(
  patientName: string,
  doctorName: string,
  date: string,
  startTime: string,
  specialization: string
): { subject: string; body: string } {
  const subject = `Reminder: Appointment with Dr. ${doctorName} Tomorrow`;
  const body = `
    <h2>Appointment Reminder</h2>
    <p>Dear ${patientName},</p>
    <p>This is a reminder of your appointment with <strong>Dr. ${doctorName}</strong> (${specialization}).</p>
    <p><strong>Date:</strong> ${date}</p>
    <p><strong>Time:</strong> ${startTime}</p>
    <p>Please bring any relevant medical records.</p>
    <br/>
    <p>Thank you,<br/>Healthcare Appointment Manager</p>
  `;
  return { subject, body };
}

export function generateCancellationEmail(
  recipientName: string,
  doctorName: string,
  date: string,
  startTime: string,
  role: 'patient' | 'doctor'
): { subject: string; body: string } {
  const subject = `Appointment Cancelled - ${date} ${startTime}`;
  const body = `
    <h2>Appointment Cancelled</h2>
    <p>Dear ${recipientName},</p>
    <p>The appointment with <strong>Dr. ${doctorName}</strong> on <strong>${date}</strong> at <strong>${startTime}</strong> has been cancelled.</p>
    ${role === 'patient'
      ? '<p>Please book another appointment at your convenience.</p>'
      : '<p>This slot is now available for rebooking.</p>'
    }
    <br/>
    <p>Thank you,<br/>Healthcare Appointment Manager</p>
  `;
  return { subject, body };
}

export function generateLeaveNotificationEmail(
  patientName: string,
  doctorName: string,
  date: string,
  startTime: string
): { subject: string; body: string } {
  const subject = `Appointment Affected - Dr. ${doctorName} on Leave`;
  const body = `
    <h2>Appointment Rescheduled Due to Doctor Leave</h2>
    <p>Dear ${patientName},</p>
    <p>Your appointment with <strong>Dr. ${doctorName}</strong> on <strong>${date}</strong> at <strong>${startTime}</strong> has been affected as the doctor is on leave.</p>
    <p>Please book a new appointment at your earliest convenience. We apologise for the inconvenience.</p>
    <br/>
    <p>Thank you,<br/>Healthcare Appointment Manager</p>
  `;
  return { subject, body };
}
