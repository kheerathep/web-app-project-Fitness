import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { BookingStatus } from '@/types/domain';

export interface ITrialBooking extends Document {
  _id: mongoose.Types.ObjectId;
  bookingCode: string;
  gymId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  planName: string;
  preferredDate: string;
  timeSlot: string;
  notes?: string;
  status: BookingStatus;
  checkedInAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const TrialBookingSchema = new Schema<ITrialBooking>(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      match: /^NF-[A-Z0-9]{6}$/,
    },
    gymId: {
      type: Schema.Types.ObjectId,
      ref: 'Gym',
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    guestName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    guestEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    guestPhone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    planName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    preferredDate: {
      type: String,
      required: true,
      trim: true,
    },
    timeSlot: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CANCELLED'],
      default: 'PENDING',
      required: true,
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

TrialBookingSchema.index({ gymId: 1, status: 1 });
TrialBookingSchema.index({ userId: 1, createdAt: -1 });

export const TrialBooking: Model<ITrialBooking> =
  mongoose.models.TrialBooking ||
  mongoose.model<ITrialBooking>('TrialBooking', TrialBookingSchema);
