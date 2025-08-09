import { Router } from 'express';
import { createChat, getChats, addGroupMember, removeGroupMember, getGroupInfo, getChatInfo } from '../controllers/chat.controller';
import { authMiddleware } from '../utils/auth';

const router = Router();

/**
 * @openapi
 * /api/chats:
 *   post:
 *     summary: Tạo chat cá nhân hoặc nhóm
 *     tags:
 *       - Chat
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *               - members
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [private, group]
 *                 description: Loại chat (private hoặc group)
 *               members:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Danh sách userId thành viên
 *               name:
 *                 type: string
 *                 description: Tên nhóm (bắt buộc nếu type là group)
 *               avatarUrl:
 *                 type: string
 *                 description: Ảnh đại diện nhóm (tùy chọn)
 *     responses:
 *       200:
 *         description: Thành công
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: Lấy danh sách chat của user
 *     tags:
 *       - Chat
 *     responses:
 *       200:
 *         description: Thành công
 *     security:
 *       - bearerAuth: []
 * /api/chats/{chatId}:
 *   get:
 *     summary: Lấy thông tin chi tiết chat (private hoặc group)
 *     tags:
 *       - Chat
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của chat hoặc group
 *     responses:
 *       200:
 *         description: Thành công
 *     security:
 *       - bearerAuth: []
 * /api/chats/{chatId}/members:
 *   post:
 *     summary: Thêm thành viên vào nhóm
 *     tags:
 *       - Chat
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của group
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 description: ID của user cần thêm vào nhóm
 *     responses:
 *       200:
 *         description: Thành công
 *     security:
 *       - bearerAuth: []
 * /api/chats/{chatId}/members/remove:
 *   post:
 *     summary: Xóa thành viên khỏi nhóm
 *     tags:
 *       - Chat
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của group
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 description: ID của user cần xóa khỏi nhóm
 *     responses:
 *       200:
 *         description: Thành công
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authMiddleware, createChat);
router.get('/', authMiddleware, getChats);
router.get('/:chatId', authMiddleware, getChatInfo);
router.post('/:chatId/members', authMiddleware, addGroupMember);
router.post('/:chatId/members/remove', authMiddleware, removeGroupMember);

export default router;
