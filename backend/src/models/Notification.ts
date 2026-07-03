import mongoose, { Schema, Document } from 'mongoose';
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

const notificationSchema = new Schema<INotificationDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      default: 'email',
    },
    channel: {
      type: String,
      enum: ['booking_confirmation', 'reminder', 'cancellation', 'leave_notification', 'medication_reminder'],
      required: true,
    },
    recipientEmail: {
      type: String,
      required: true,
    },
    recipientName: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(NotificationStatus),
      default: NotificationStatus.PENDING,
    },
    retryCount: {
      type: Number,
      default: 0,
    },
    maxRetries: {
      type: Number,
      default: 3,
    },
    errorMessage: {
      type: String,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ status: 1, retryCount: 1 });

export default mongoose.model<INotificationDocument>('Notification', notificationSchema);
