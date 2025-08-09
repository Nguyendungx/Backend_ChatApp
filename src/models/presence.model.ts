import mongoose, { Document, Schema } from 'mongoose';

export interface IPresence extends Document {
  userId: mongoose.Types.ObjectId;
  isOnline: boolean;
  lastActiveAt: Date;
}

const PresenceSchema = new Schema<IPresence>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  isOnline: { type: Boolean, default: false },
  lastActiveAt: { type: Date, default: Date.now },
});

export const PresenceModel = mongoose.model<IPresence>('Presence', PresenceSchema);
