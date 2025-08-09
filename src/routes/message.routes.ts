import { Router } from 'express';
import { sendMessage, revokeMessage, deleteMessage, pinMessage, markAsSeen, getMessages } from '../controllers/message.controller';
import { authMiddleware } from '../utils/auth';

const router = Router();

/**
 * @openapi
 * /api/messages:
 *   post:
 *     summary: Gửi tin nhắn (text, hình ảnh, file)
 *     tags:
 *       - Message
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - chatId
 *               - type
 *               - content
 *             properties:
 *               chatId:
 *                 type: string
 *                 description: ID của chat/group
 *               type:
 *                 type: string
 *                 enum: [text, image, file]
 *                 description: Loại tin nhắn
 *               content:
 *                 type: string
 *                 description: Nội dung tin nhắn
 *               fileUrl:
 *                 type: string
 *                 description: URL file (nếu type là image/file)
 *               fileName:
 *                 type: string
 *                 description: Tên file (nếu type là file)
 *     responses:
 *       200:
 *         description: Thành công
 * /api/messages/{chatId}:
 *   get:
 *     summary: Lấy danh sách tin nhắn trong chat/group
 *     tags:
 *       - Message
 *     parameters:
 *       - in: path
 *         name: chatId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của chat hoặc group
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Trang hiện tại
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Số tin nhắn mỗi trang
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Thành công
 * /api/messages/{messageId}/revoke:
 *   post:
 *     summary: Thu hồi tin nhắn
 *     tags:
 *       - Message
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Thành công
 * /api/messages/{messageId}:
 *   delete:
 *     summary: Xóa tin nhắn
 *     tags:
 *       - Message
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Thành công
 * /api/messages/{messageId}/pin:
 *   post:
 *     summary: Ghim tin nhắn
 *     tags:
 *       - Message
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Thành công
 * /api/messages/{messageId}/seen:
 *   post:
 *     summary: Đánh dấu đã xem
 *     tags:
 *       - Message
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Thành công
 */
router.post('/', authMiddleware, sendMessage);
router.get('/:chatId', authMiddleware, getMessages);
router.post('/:messageId/revoke', authMiddleware, revokeMessage);
router.delete('/:messageId', authMiddleware, deleteMessage);
router.post('/:messageId/pin', authMiddleware, pinMessage);
router.post('/:messageId/seen', authMiddleware, markAsSeen);

export default router;
