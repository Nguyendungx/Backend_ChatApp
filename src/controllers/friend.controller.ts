import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { IFriendRequest, IFriend, FriendRequestModel, FriendModel } from '../models/friend.model';

export async function sendFriendRequest(req: Request, res: Response) {
  const { from, to } = req.body;
  if (!from || !to) return res.status(400).json({ error: 'Missing from or to' });
  if (from === to) return res.status(400).json({ error: 'Cannot send request to yourself' });
  const exists = await FriendRequestModel.findOne({ from, to, status: 'pending' });
  if (exists) return res.status(409).json({ error: 'Request already sent' });
  const newRequest = await FriendRequestModel.create({ from, to, status: 'pending' });
  res.status(200).json({ message: 'Friend request sent', data: [newRequest] });
}

export async function acceptFriendRequest(req: Request, res: Response) {
  const { requestId } = req.params;
  const request = await FriendRequestModel.findById(requestId);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'Request already handled' });
  request.status = 'accepted';
  request.updatedAt = new Date();
  await request.save();
  const friendA = await FriendModel.create({ userId: request.from, friendId: request.to });
  const friendB = await FriendModel.create({ userId: request.to, friendId: request.from });
  res.status(200).json({ message: 'Friend request accepted', data: [friendA, friendB] });
}

export async function rejectFriendRequest(req: Request, res: Response) {
  const { requestId } = req.params;
  const request = await FriendRequestModel.findById(requestId);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'Request already handled' });
  request.status = 'rejected';
  request.updatedAt = new Date();
  await request.save();
  res.status(200).json({ message: 'Friend request rejected', data: [request] });
}

export async function getContacts(req: Request, res: Response) {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'Missing userId' });
  const contactList = await FriendModel.find({ userId });
  res.status(200).json({ message: 'Contacts fetched', data: contactList });
}
