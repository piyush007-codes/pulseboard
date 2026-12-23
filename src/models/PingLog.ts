import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IPingLog extends Document {
  monitorId: Types.ObjectId;
  statusCode: number | null;
  latencyMs: number;
  isUp: boolean;
  error: string | null;
  checkedAt: Date;
}

// PINGLOG SCHEMAS
const PingLogSchema = new Schema<IPingLog>({
  monitorId: {
    type: Schema.Types.ObjectId,
    ref: 'Monitor',
    required: true,
    index: true,
  },
  statusCode: { type: Number, default: null },
  latencyMs: { type: Number, required: true },
  isUp: { type: Boolean, required: true },
  error: { type: String, default: null },
  checkedAt: { type: Date, default: Date.now },
});

// Fast lookup for a monitor's recent history
PingLogSchema.index({ monitorId: 1, checkedAt: -1 });

// Auto-delete logs after 30 days (keeps free M0 storage clean)
PingLogSchema.index({ checkedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const PingLog: Model<IPingLog> =
  mongoose.models.PingLog || mongoose.model<IPingLog>('PingLog', PingLogSchema);