import mongoose, { Document, Schema } from 'mongoose';

export interface IMember {
  userId: mongoose.Types.ObjectId;
  joinedAt: Date;
  role: 'admin' | 'member';
}

const MemberSchema = new Schema<IMember>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  joinedAt: { type: Date, default: Date.now },
  role: { type: String, enum: ['admin', 'member'], default: 'member' },
});

export interface IChat extends Document {
  type: 'private' | 'group';
  members: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const ChatSchema = new Schema<IChat>({
  type: { type: String, enum: ['private', 'group'], required: true },
  members: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const ChatModel = mongoose.model<IChat>('Chat', ChatSchema);

export interface IGroup extends IChat {
  name: string;
  avatarUrl?: string;
  groupMembers: IMember[];
}

const GroupSchema = new Schema<IGroup>({
  type: { type: String, enum: ['private', 'group'], required: true },
  members: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
  name: { type: String, required: true },
  avatarUrl: { type: String },
  groupMembers: [MemberSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const GroupModel = mongoose.model<IGroup>('Group', GroupSchema);
