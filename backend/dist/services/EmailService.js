"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
exports.createAndSendNotification = createAndSendNotification;
exports.generateBookingConfirmationEmail = generateBookingConfirmationEmail;
exports.generateReminderEmail = generateReminderEmail;
exports.generateCancellationEmail = generateCancellationEmail;
exports.generateLeaveNotificationEmail = generateLeaveNotificationEmail;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = __importDefault(require("../config/env"));
const Notification_1 = __importDefault(require("../models/Notification"));
const types_1 = require("../types");
let transporter = null;
function getTransporter() {
    if (!transporter) {
        transporter = nodemailer_1.default.createTransport({
            host: env_1.default.EMAIL_HOST,
            port: env_1.default.EMAIL_PORT,
            secure: env_1.default.EMAIL_PORT === 465,
            auth: {
                user: env_1.default.EMAIL_USER,
                pass: env_1.default.EMAIL_PASS,
            },
        });
    }
    return transporter;
}
function isEmailConfigured() {
    return !!env_1.default.EMAIL_USER && !!env_1.default.EMAIL_PASS;
}
async function sendEmail(to, subject, html) {
    if (!isEmailConfigured()) {
        console.warn('Email not configured. Skipping send.');
        return { success: false, error: 'Email service not configured' };
    }
    try {
        const t = getTransporter();
        await t.sendMail({
            from: `"Healthcare App" <${env_1.default.EMAIL_FROM}>`,
            to,
            subject,
            html,
        });
        return { success: true };
    }
    catch (error) {
        console.error('Email send error:', error.message);
        return { success: false, error: error.message };
    }
}
async function createAndSendNotification(userId, channel, recipientEmail, recipientName, subject, body) {
    const notification = await Notification_1.default.create({
        userId,
        type: 'email',
        channel,
        recipientEmail,
        recipientName,
        subject,
        body,
        status: types_1.NotificationStatus.PENDING,
        maxRetries: 3,
    });
    const result = await sendEmail(recipientEmail, subject, body);
    if (result.success) {
        notification.status = types_1.NotificationStatus.SENT;
    }
    else {
        notification.status = types_1.NotificationStatus.FAILED;
        notification.errorMessage = result.error;
    }
    await notification.save();
}
function generateBookingConfirmationEmail(patientName, doctorName, date, startTime, endTime, specialization) {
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
function generateReminderEmail(patientName, doctorName, date, startTime, specialization) {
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
function generateCancellationEmail(recipientName, doctorName, date, startTime, role) {
    const subject = `Appointment Cancelled - ${date} ${startTime}`;
    const body = `
    <h2>Appointment Cancelled</h2>
    <p>Dear ${recipientName},</p>
    <p>The appointment with <strong>Dr. ${doctorName}</strong> on <strong>${date}</strong> at <strong>${startTime}</strong> has been cancelled.</p>
    ${role === 'patient'
        ? '<p>Please book another appointment at your convenience.</p>'
        : '<p>This slot is now available for rebooking.</p>'}
    <br/>
    <p>Thank you,<br/>Healthcare Appointment Manager</p>
  `;
    return { subject, body };
}
function generateLeaveNotificationEmail(patientName, doctorName, date, startTime) {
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
//# sourceMappingURL=EmailService.js.map