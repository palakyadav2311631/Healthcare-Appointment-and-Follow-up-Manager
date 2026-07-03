"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startBackgroundJobs = startBackgroundJobs;
const node_cron_1 = __importDefault(require("node-cron"));
const Notification_1 = __importDefault(require("../models/Notification"));
const MedicationReminder_1 = __importDefault(require("../models/MedicationReminder"));
const Appointment_1 = __importDefault(require("../models/Appointment"));
const types_1 = require("../types");
const EmailService_1 = require("../services/EmailService");
function startBackgroundJobs() {
    retryFailedNotifications();
    sendMedicationReminders();
    sendAppointmentReminders();
    console.log('Background jobs scheduled');
}
function retryFailedNotifications() {
    node_cron_1.default.schedule('*/5 * * * *', async () => {
        console.log('[Job] Retrying failed notifications...');
        try {
            const failedNotifications = await Notification_1.default.find({
                status: types_1.NotificationStatus.FAILED,
                retryCount: { $lt: 3 },
            }).limit(20);
            for (const notif of failedNotifications) {
                const result = await (0, EmailService_1.sendEmail)(notif.recipientEmail, notif.subject, notif.body);
                notif.retryCount += 1;
                if (result.success) {
                    notif.status = types_1.NotificationStatus.SENT;
                    notif.errorMessage = undefined;
                }
                else {
                    notif.errorMessage = result.error;
                    if (notif.retryCount >= notif.maxRetries) {
                        notif.status = types_1.NotificationStatus.FAILED;
                    }
                }
                await notif.save();
            }
            if (failedNotifications.length > 0) {
                console.log(`[Job] Retried ${failedNotifications.length} notifications`);
            }
        }
        catch (error) {
            console.error('[Job] Notification retry error:', error);
        }
    });
}
function sendMedicationReminders() {
    node_cron_1.default.schedule('0 8,20 * * *', async () => {
        console.log('[Job] Sending medication reminders...');
        try {
            const now = new Date();
            const reminders = await MedicationReminder_1.default.find({
                active: true,
                startDate: { $lte: now },
                endDate: { $gte: now },
                $or: [
                    { lastSentAt: { $exists: false } },
                    { lastSentAt: null },
                    {
                        $expr: {
                            $gte: [
                                { $subtract: [now, '$lastSentAt'] },
                                12 * 60 * 60 * 1000,
                            ],
                        },
                    },
                ],
            }).populate('patientId', 'name email');
            for (const reminder of reminders) {
                const patient = reminder.patientId;
                if (!patient?.email)
                    continue;
                const subject = `Medication Reminder: ${reminder.medicationName}`;
                const body = `
          <h2>Medication Reminder</h2>
          <p>Dear ${patient.name},</p>
          <p>It's time for your medication:</p>
          <p><strong>Medication:</strong> ${reminder.medicationName}</p>
          <p><strong>Dosage:</strong> ${reminder.dosage}</p>
          <p><strong>Frequency:</strong> ${reminder.frequency}</p>
          <hr/>
          <p>Please follow your doctor's instructions.</p>
        `;
                const result = await (0, EmailService_1.sendEmail)(patient.email, subject, body);
                if (result.success) {
                    reminder.lastSentAt = now;
                    await reminder.save();
                }
            }
        }
        catch (error) {
            console.error('[Job] Medication reminder error:', error);
        }
    });
}
function sendAppointmentReminders() {
    node_cron_1.default.schedule('0 9 * * *', async () => {
        console.log('[Job] Sending appointment reminders...');
        try {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const dateStr = tomorrow.toISOString().split('T')[0];
            const appointments = await Appointment_1.default.find({
                date: dateStr,
                status: 'scheduled',
            })
                .populate('patientId', 'name email')
                .populate('doctorId', 'name email');
            for (const apt of appointments) {
                const patient = apt.patientId;
                const doctor = apt.doctorId;
                if (patient?.email) {
                    const subject = `Reminder: Appointment Tomorrow at ${apt.startTime}`;
                    const body = `
            <h2>Appointment Reminder</h2>
            <p>Dear ${patient.name},</p>
            <p>This is a reminder for your appointment tomorrow.</p>
            <p><strong>Doctor:</strong> Dr. ${doctor?.name}</p>
            <p><strong>Date:</strong> ${apt.date}</p>
            <p><strong>Time:</strong> ${apt.startTime} - ${apt.endTime}</p>
          `;
                    await (0, EmailService_1.sendEmail)(patient.email, subject, body);
                }
                if (doctor?.email) {
                    const subject = `Reminder: Appointment with ${patient?.name} Tomorrow`;
                    const body = `
            <h2>Appointment Reminder</h2>
            <p>Dear Dr. ${doctor.name},</p>
            <p>You have an appointment tomorrow.</p>
            <p><strong>Patient:</strong> ${patient?.name}</p>
            <p><strong>Date:</strong> ${apt.date}</p>
            <p><strong>Time:</strong> ${apt.startTime} - ${apt.endTime}</p>
          `;
                    await (0, EmailService_1.sendEmail)(doctor.email, subject, body);
                }
            }
        }
        catch (error) {
            console.error('[Job] Appointment reminder error:', error);
        }
    });
}
//# sourceMappingURL=scheduler.js.map