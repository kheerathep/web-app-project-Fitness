import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type {
  AmenityKey,
  GeoPoint,
  GymStatus,
  LocalizedString,
  PriceUnit,
} from '@/types/domain';

export interface IGymPlan {
  name: LocalizedString;
  price: LocalizedString;
  priceNumeric: number;
  duration: PriceUnit;
  perks: LocalizedString[];
}

export interface IGymAmenity {
  key: AmenityKey;
  icon: string;
  name: LocalizedString;
}

export interface IGymOpeningDay {
  day: LocalizedString;
  time: LocalizedString;
}

export interface IGym extends Document {
  _id: mongoose.Types.ObjectId;
  slug: string;
  legacyId?: number;
  name: LocalizedString;
  description: LocalizedString;
  address: LocalizedString;
  district: string;
  location: GeoPoint;
  startingPrice: number;
  priceUnit: PriceUnit;
  priceLabel: LocalizedString;
  plans: IGymPlan[];
  amenities: IGymAmenity[];
  openingHours: {
    status: LocalizedString;
    days: IGymOpeningDay[];
  };
  is24Hours: boolean;
  tags: string[];
  website: string;
  contact: string;
  thumbnailUrl: string;
  coverImageUrl: string;
  gallery: string[];
  ownerId?: mongoose.Types.ObjectId | null;
  status: GymStatus;
  rejectionReason?: string | null;
  verified: boolean;
  ratingAvg: number;
  reviewsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const LocalizedStringSchema = new Schema<LocalizedString>(
  {
    th: { type: String, required: true, trim: true },
    en: { type: String, required: true, trim: true },
    cn: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const GymPlanSchema = new Schema<IGymPlan>(
  {
    name: { type: LocalizedStringSchema, required: true },
    price: { type: LocalizedStringSchema, required: true },
    priceNumeric: { type: Number, required: true, min: 0 },
    duration: { type: String, enum: ['day', 'month'], required: true, default: 'month' },
    perks: { type: [LocalizedStringSchema], default: [] },
  },
  { _id: false }
);

const GymAmenitySchema = new Schema<IGymAmenity>(
  {
    key: {
      type: String,
      enum: [
        'free_weights',
        'cardio',
        'ac',
        'showers',
        'parking',
        'wifi',
        'locker',
        'trainer',
        'classes',
        'sauna',
        'pool',
        '24hr',
      ],
      required: true,
    },
    icon: { type: String, required: true, trim: true },
    name: { type: LocalizedStringSchema, required: true },
  },
  { _id: false }
);

const GymOpeningDaySchema = new Schema<IGymOpeningDay>(
  {
    day: { type: LocalizedStringSchema, required: true },
    time: { type: LocalizedStringSchema, required: true },
  },
  { _id: false }
);

const GymSchema = new Schema<IGym>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    legacyId: {
      type: Number,
      index: true,
      sparse: true,
    },
    name: { type: LocalizedStringSchema, required: true },
    description: { type: LocalizedStringSchema, required: true },
    address: { type: LocalizedStringSchema, required: true },
    district: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true,
        validate: {
          validator: (coords: number[]) =>
            Array.isArray(coords) &&
            coords.length === 2 &&
            coords[0] >= -180 &&
            coords[0] <= 180 &&
            coords[1] >= -90 &&
            coords[1] <= 90,
          message: 'Coordinates must be [lng, lat] within valid ranges',
        },
      },
    },
    startingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    priceUnit: {
      type: String,
      enum: ['day', 'month'],
      required: true,
      default: 'month',
    },
    priceLabel: { type: LocalizedStringSchema, required: true },
    plans: { type: [GymPlanSchema], default: [] },
    amenities: { type: [GymAmenitySchema], default: [] },
    openingHours: {
      status: { type: LocalizedStringSchema, required: true },
      days: { type: [GymOpeningDaySchema], default: [] },
    },
    is24Hours: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    contact: {
      type: String,
      default: '-',
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      required: true,
      trim: true,
    },
    coverImageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    gallery: {
      type: [String],
      default: [],
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      required: true,
    },
    rejectionReason: {
      type: String,
      default: null,
      trim: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    ratingAvg: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

GymSchema.index({ location: '2dsphere' });
GymSchema.index({ status: 1, startingPrice: 1 });
GymSchema.index({ status: 1, ratingAvg: -1 });
GymSchema.index({ ownerId: 1 });

export const Gym: Model<IGym> =
  mongoose.models.Gym || mongoose.model<IGym>('Gym', GymSchema);
