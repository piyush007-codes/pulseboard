import mongoose, { Schema, Document, Model } from 'mongoose';

export type MonitorStatus = 'up' | 'down' | 'pending';

export interface IMonitor extends Document {
  name: string;
  url: string;
  method: 'GET' | 'HEAD' | 'POST';
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatus: number;
  status: MonitorStatus;
  isActive: boolean;
  lastCheckedAt: Date | null;
  lastLatencyMs: number | null;
  lastStatusCode: number | null;
  createdAt: Date;
  updatedAt: Date;
}

const MonitorSchema = new Schema<IMonitor>(
  {
    name: {
      type: String,
      required: [true, 'Monitor name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
      validate: {
        validator: (v: string) => /^https?:\/\/.+/.test(v),
        message: 'URL must start with http:// or https://',
      },
    },
    method: {
      type: String,
      enum: ['GET', 'HEAD', 'POST'],
      default: 'GET',
    },
    intervalSeconds: {
      type: Number,
      default: 60,
      min: [30, 'Minimum interval is 30 seconds'],
      max: [3600, 'Maximum interval is 1 hour'],
    },
    timeoutMs: {
      type: Number,
      default: 10000,
      min: 1000,
      max: 30000,
    },
    expectedStatus: {
      type: Number,
      default: 200,
    },
    status: {
      type: String,
      enum: ['up', 'down', 'pending'],
      default: 'pending',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastCheckedAt: { type: Date, default: null },
    lastLatencyMs: { type: Number, default: null },
    lastStatusCode: { type: Number, default: null },
  },
  { timestamps: true }
);


export const Monitor: Model<IMonitor> =
  mongoose.models.Monitor || mongoose.model<IMonitor>('Monitor', MonitorSchema);