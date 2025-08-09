import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/user.model';

const JWT_SECRET = 'your_jwt_secret';

export async function register(req: Request, res: Response) {
  const { username, password, name, email } = req.body;
  if (!username || !password || !name || !email) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const exists = await UserModel.findOne({ username });
  if (exists) {
    return res.status(409).json({ error: 'Username already exists' });
  }
  const user = new UserModel({ username, password, name, email });
  await user.save();
  res.status(200).json({ message: 'User registered', data: [user] });
}

export async function login(req: Request, res: Response) {
  const { username, password } = req.body;
  const user = await UserModel.findOne({ username, password });
  if (!user || !user._id) return res.status(401).json({ error: 'Invalid credentials' });
  const userId = typeof user._id === 'object' && user._id.toString ? user._id.toString() : String(user._id);
  const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '1d' });
  await user.save();
  const userObj = user.toObject();
  res.status(200).json({ message: 'Login successful', data: [{ token, user: userObj }] });
}

export async function getMe(req: Request, res: Response) {
  // @ts-ignore
  const userId = req.userId;
  const user = await UserModel.findById(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.status(200).json({ message: 'User profile', data: [user] });
}

export async function getUsers(req: Request, res: Response) {
  const users = await UserModel.find();
  res.status(200).json({ message: 'User list', data: users });
}
