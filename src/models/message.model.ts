import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  chatId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  type: 'text' | 'image' | 'file';
  content: string;
  fileUrl?: string;
  fileName?: string;
  isRevoked: boolean;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
  seenBy: mongoose.Types.ObjectId[];
}

const MessageSchema = new Schema<IMessage>({
  chatId: { type: Schema.Types.ObjectId, ref: 'Chat', required: true },
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['text', 'image', 'file'], required: true },
  content: { type: String, required: true },
  fileUrl: { type: String },
  fileName: { type: String },
  isRevoked: { type: Boolean, default: false },
  isPinned: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  deletedAt: { type: Date },
  seenBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
});

export const MessageModel = mongoose.model<IMessage>('Message', MessageSchema);
