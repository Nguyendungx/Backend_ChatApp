import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { IChat, IGroup, IMember, ChatModel, GroupModel } from '../models/chat.model';

// Khai báo interface mở rộng cho Request
interface AuthenticatedRequest extends Request {
  userId?: string;
}

export async function createChat(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    const { type, members, name, avatarUrl } = req.body;
    
    if (!type || !Array.isArray(members) || members.length < 2) {
      return res.status(400).json({ error: 'Invalid chat data' });
    }
    
    // Đảm bảo user hiện tại nằm trong danh sách members
    if (!members.includes(userId)) {
      return res.status(403).json({ error: 'You must be a member of the chat' });
    }
    
    if (type === 'private') {
      const chat = await ChatModel.create({
        type: 'private',
        members,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return res.status(201).json({ message: 'Private chat created', data: [chat] });
    }
    
    if (type === 'group') {
      if (!name) return res.status(400).json({ error: 'Missing group name' });
      
      const groupMembers: IMember[] = members.map((uid: string, idx: number) => ({
        userId: new Types.ObjectId(uid),
        joinedAt: new Date(),
        role: uid === userId ? 'admin' : 'member',
      }));
      
      const group = await GroupModel.create({
        type: 'group',
        members,
        name,
        avatarUrl,
        groupMembers,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      return res.status(201).json({ message: 'Group chat created', data: [group] });
    }
    
    return res.status(400).json({ error: 'Invalid chat type' });
  } catch (error) {
    console.error('Create chat error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getChats(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    
    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }
    
    const userChats = await ChatModel.find({ 
      members: userId,
      type: 'private'
    });
    
    const userGroups = await GroupModel.find({ 
      members: userId,
      type: 'group'
    });
    
    const allChats = [...userChats, ...userGroups];
    
    res.status(200).json({ 
      message: 'Chats fetched successfully', 
      data: allChats,
      count: allChats.length
    });
  } catch (error) {
    console.error('Get chats error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function addGroupMember(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    const { chatId } = req.params;
    const { userId: newMemberId } = req.body;
    
    console.log('Adding group member:', { userId, chatId, newMemberId });
    
    if (!newMemberId) {
      return res.status(400).json({ error: 'Missing new member ID' });
    }
    
    // Tìm group (không phải chat private)
    const group = await GroupModel.findById(chatId);
    if (!group) {
      console.log('Group not found with ID:', chatId);
      return res.status(404).json({ error: 'Group not found' });
    }
    
    console.log('Found group:', group.name);
    
    // Kiểm tra user hiện tại có phải là admin không
    const currentUserMember = group.groupMembers.find(
      (m) => String(m.userId) === String(userId)
    );
    
    console.log('Current user member:', currentUserMember);
    
    if (!currentUserMember || currentUserMember.role !== 'admin') {
      console.log('User is not admin');
      return res.status(403).json({ error: 'Only admin can add members' });
    }
    
    // Kiểm tra user đã trong nhóm chưa
    if (group.members.map(String).includes(String(newMemberId))) {
      console.log('User already in group');
      return res.status(409).json({ error: 'User already in group' });
    }
    
    // Thêm thành viên mới
    group.members.push(newMemberId);
    group.groupMembers.push({ 
      userId: new Types.ObjectId(newMemberId), 
      joinedAt: new Date(), 
      role: 'member' 
    });
    group.updatedAt = new Date();
    
    await group.save();
    await group.populate('members', 'username name email');
    
    console.log('Member added successfully');
    
    res.status(200).json({ 
      message: 'Member added successfully', 
      data: [group] 
    });
  } catch (error) {
    console.error('Add group member error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function removeGroupMember(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    const { chatId } = req.params;
    const { userId: memberToRemove } = req.body;
    
    console.log('Removing group member:', { userId, chatId, memberToRemove });
    
    if (!memberToRemove) {
      return res.status(400).json({ error: 'Missing member ID to remove' });
    }
    
    // Tìm group (không phải chat private)
    const group = await GroupModel.findById(chatId);
    if (!group) {
      console.log('Group not found with ID:', chatId);
      return res.status(404).json({ error: 'Group not found' });
    }
    
    console.log('Found group:', group.name);
    
    // Kiểm tra quyền admin
    const currentUserMember = group.groupMembers.find(
      (m) => String(m.userId) === String(userId)
    );
    
    console.log('Current user member:', currentUserMember);
    
    if (!currentUserMember || currentUserMember.role !== 'admin') {
      console.log('User is not admin');
      return res.status(403).json({ error: 'Only admin can remove members' });
    }
    
    // Không cho phép admin tự xóa mình
    if (String(userId) === String(memberToRemove)) {
      console.log('Admin cannot remove themselves');
      return res.status(400).json({ error: 'Admin cannot remove themselves' });
    }
    
    // Xóa thành viên
    group.members = group.members.filter(m => String(m) !== String(memberToRemove));
    group.groupMembers = group.groupMembers.filter(m => String(m.userId) !== String(memberToRemove));
    group.updatedAt = new Date();
    
    await group.save();
    await group.populate('members', 'username name email');
    
    console.log('Member removed successfully');
    
    res.status(200).json({ 
      message: 'Member removed successfully', 
      data: [group] 
    });
  } catch (error) {
    console.error('Remove group member error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getGroupInfo(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    const { chatId } = req.params;
    
    console.log('Getting group info:', { userId, chatId });
    
    // Chỉ tìm group, không phải chat private
    const group = await GroupModel.findById(chatId);
    console.log('Found group:', group ? 'Yes' : 'No');
    
    if (!group) {
      console.log('Group not found with ID:', chatId);
      return res.status(404).json({ error: 'Group not found', chatId });
    }
    
    // Kiểm tra user có trong nhóm không
    const isMember = group.members.map(String).includes(String(userId));
    console.log('User is member:', isMember);
    
    if (!isMember) {
      console.log('User not in group:', { userId, groupMembers: group.members.map(String) });
      return res.status(403).json({ error: 'You are not a member of this group' });
    }
    
    await group.populate('members', 'username name email');
    console.log('Group populated successfully');
    
    res.status(200).json({ 
      message: 'Group info fetched successfully', 
      data: [group] 
    });
  } catch (error) {
    console.error('Get group info error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getChatInfo(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    const { chatId } = req.params;
    
    console.log('Getting chat info:', { userId, chatId });
    
    // Tìm cả chat private và group
    const chat = await ChatModel.findById(chatId);
    const group = await GroupModel.findById(chatId);
    
    console.log('Found chat:', chat ? 'Yes' : 'No');
    console.log('Found group:', group ? 'Yes' : 'No');
    
    const targetChat = chat || group;
    if (!targetChat) {
      console.log('Chat not found with ID:', chatId);
      return res.status(404).json({ error: 'Chat not found', chatId });
    }
    
    // Kiểm tra user có trong chat không
    const isMember = targetChat.members.map(String).includes(String(userId));
    console.log('User is member:', isMember);
    
    if (!isMember) {
      console.log('User not in chat:', { userId, chatMembers: targetChat.members.map(String) });
      return res.status(403).json({ error: 'You are not a member of this chat' });
    }
    
    // Populate thông tin members
    if (chat) {
      await chat.populate('members', 'username name email');
    } else if (group) {
      await group.populate('members', 'username name email');
    }
    console.log('Chat populated successfully');
    
    res.status(200).json({ 
      message: 'Chat info fetched successfully', 
      data: [targetChat] 
    });
  } catch (error) {
    console.error('Get chat info error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
