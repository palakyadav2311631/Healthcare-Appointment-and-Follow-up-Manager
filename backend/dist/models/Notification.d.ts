import mongoose, { Document } from 'mongoose';
import { NotificationStatus } from '../types';
export interface INotificationDocument extends Document {
    userId: mongoose.Types.ObjectId;
    type: 'email';
    channel: 'booking_confirmation' | 'reminder' | 'cancellation' | 'leave_notification' | 'medication_reminder';
    recipientEmail: string;
    recipientName: string;
    subject: string;
    body: string;
    status: NotificationStatus;
    retryCount: number;
    maxRetries: number;
    errorMessage?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<INotificationDocument, {}, {}, {}, mongoose.Document<unknown, {}, INotificationDocument, {}, {}> & INotificationDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Notification.d.ts.map