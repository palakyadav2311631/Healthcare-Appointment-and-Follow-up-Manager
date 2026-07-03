export declare function sendEmail(to: string, subject: string, html: string): Promise<{
    success: boolean;
    error?: string;
}>;
export declare function createAndSendNotification(userId: string, channel: 'booking_confirmation' | 'reminder' | 'cancellation' | 'leave_notification' | 'medication_reminder', recipientEmail: string, recipientName: string, subject: string, body: string): Promise<void>;
export declare function generateBookingConfirmationEmail(patientName: string, doctorName: string, date: string, startTime: string, endTime: string, specialization: string): {
    subject: string;
    body: string;
};
export declare function generateReminderEmail(patientName: string, doctorName: string, date: string, startTime: string, specialization: string): {
    subject: string;
    body: string;
};
export declare function generateCancellationEmail(recipientName: string, doctorName: string, date: string, startTime: string, role: 'patient' | 'doctor'): {
    subject: string;
    body: string;
};
export declare function generateLeaveNotificationEmail(patientName: string, doctorName: string, date: string, startTime: string): {
    subject: string;
    body: string;
};
//# sourceMappingURL=EmailService.d.ts.map