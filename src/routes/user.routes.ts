import { Router } from 'express';
import { register, login, getMe, getUsers } from '../controllers/user.controller';
import { authMiddleware } from '../utils/auth';

const router = Router();

/**
 * @openapi
 * /api/users/register:
 *   post:
 *     summary: Đăng ký tài khoản mới
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Đăng ký thành công
 *
 * /api/users/login:
 *   post:
 *     summary: Đăng nhập
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *
 * /api/users/me:
 *   get:
 *     summary: Lấy thông tin user hiện tại
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lấy thông tin user thành công
 *
 * /api/users/users:
 *   get:
 *     summary: Lấy danh sách user
 *     tags:
 *       - User
 *     responses:
 *       200:
 *         description: Lấy danh sách user thành công
 */
router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getMe);
router.get('/users', authMiddleware, getUsers);

export default router;
