import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { IMessage, MessageModel } from '../models/message.model';
import { ChatModel, GroupModel } from '../models/chat.model';

// Khai báo interface mở rộng cho Request
interface AuthenticatedRequest extends Request {
  userId?: string;
}

export async function sendMessage(req: AuthenticatedRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  const { chatId, type, content, fileUrl, fileName } = req.body;
  if (!chatId || !type || !content) {
    return res.status(400).json({ error: 'Missing message data' });
  }
  const message = await MessageModel.create({
    chatId,
    senderId: userId,
    type,
    content,
    fileUrl,
    fileName,
    isRevoked: false,
    isPinned: false,
    seenBy: [],
  });
  res.status(200).json({ message: 'Message sent', data: [message] });
}

export async function revokeMessage(req: AuthenticatedRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  const { messageId } = req.params;
  const message = await MessageModel.findById(messageId);
  if (!message) return res.status(404).json({ error: 'Message not found' });
  // Chỉ cho phép người gửi thu hồi tin nhắn
  if (String(message.senderId) !== String(userId)) {
    return res.status(403).json({ error: 'Only sender can revoke message' });
  }
  message.isRevoked = true;
  message.updatedAt = new Date();
  await message.save();
  res.status(200).json({ message: 'Message revoked', data: [message] });
}

export async function deleteMessage(req: AuthenticatedRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  const { messageId } = req.params;
  const message = await MessageModel.findById(messageId);
  if (!message) return res.status(404).json({ error: 'Message not found' });
  // Chỉ cho phép người gửi xóa tin nhắn
  if (String(message.senderId) !== String(userId)) {
    return res.status(403).json({ error: 'Only sender can delete message' });
  }
  await MessageModel.findByIdAndDelete(messageId);
  res.status(200).json({ message: 'Message deleted', data: [message] });
}

export async function pinMessage(req: AuthenticatedRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  const { messageId } = req.params;
  const message = await MessageModel.findById(messageId);
  if (!message) return res.status(404).json({ error: 'Message not found' });
  // Chỉ cho phép người gửi ghim tin nhắn
  if (String(message.senderId) !== String(userId)) {
    return res.status(403).json({ error: 'Only sender can pin message' });
  }
  message.isPinned = true;
  message.updatedAt = new Date();
  await message.save();
  res.status(200).json({ message: 'Message pinned', data: [message] });
}

export async function markAsSeen(req: AuthenticatedRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ error: 'User not authenticated' });
  }
  const { messageId } = req.params;
  console.log('Marking message as seen:', { messageId, userId });
  
  const message = await MessageModel.findById(messageId);
  if (!message) {
    console.log('Message not found with ID:', messageId);
    return res.status(404).json({ error: 'Message not found', messageId });
  }
  
  if (!message.seenBy.map(String).includes(String(userId))) {
    message.seenBy.push(new Types.ObjectId(userId));
    console.log('Added user to seenBy:', userId);
  } else {
    console.log('User already marked as seen:', userId);
  }
  
  await message.save();
  res.status(200).json({ message: 'Message marked as seen', data: [message] });
}

export async function getMessages(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const { chatId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    if (!chatId) {
      return res.status(400).json({ error: 'Missing chatId' });
    }
    
    // Kiểm tra user có trong chat/group không
    const chat = await ChatModel.findById(chatId);
    const group = await GroupModel.findById(chatId);
    
    const targetChat = chat || group;
    if (!targetChat) {
      return res.status(404).json({ error: 'Chat not found' });
    }
    if (!targetChat.members.map(String).includes(String(userId))) {
      return res.status(403).json({ error: 'You are not a member of this chat' });
    }
    
    // Lấy tin nhắn với phân trang
    const skip = (Number(page) - 1) * Number(limit);
    const messages = await MessageModel.find({ chatId })
      .sort({ createdAt: -1 }) // Tin nhắn mới nhất trước
      .skip(skip)
      .limit(Number(limit))
      .populate('senderId', 'username name email');
    
    // Đếm tổng số tin nhắn
    const totalMessages = await MessageModel.countDocuments({ chatId });
    
    res.status(200).json({
      message: 'Messages fetched successfully',
      data: messages.reverse(), // Đảo lại thứ tự để tin nhắn cũ trước
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: totalMessages,
        totalPages: Math.ceil(totalMessages / Number(limit))
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
