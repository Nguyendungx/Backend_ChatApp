import { Router } from 'express';
import { setOnline, setOffline, getPresence, getBulkPresence, getMyPresence } from '../controllers/presence.controller';
import { authMiddleware } from '../utils/auth';

const router = Router();

/**
 * @openapi
 * components:
 *   schemas:
 *     Presence:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Unique identifier for the presence record
 *           example: "507f1f77bcf86cd799439011"
 *         userId:
 *           type: string
 *           description: User ID
 *           example: "507f1f77bcf86cd799439012"
 *         isOnline:
 *           type: boolean
 *           description: Online status of the user
 *           example: true
 *         lastActiveAt:
 *           type: string
 *           format: date-time
 *           description: Last active timestamp
 *           example: "2024-01-01T12:00:00.000Z"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Record creation timestamp
 *           example: "2024-01-01T12:00:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Record last update timestamp
 *           example: "2024-01-01T12:00:00.000Z"
 *     
 *     SuccessResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Success message
 *           example: "User set online"
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Presence'
 *     
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Error message
 *           example: "Unauthorized"
 *         message:
 *           type: string
 *           description: Detailed error message
 *           example: "User ID not found in token"
 */

/**
 * @openapi
 * /api/presence/online:
 *   post:
 *     summary: Set current user online status
 *     description: Marks the authenticated user as online and updates their last active timestamp
 *     tags:
 *       - Presence
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User successfully set online
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               message: "User set online"
 *               data:
 *                 - _id: "507f1f77bcf86cd799439011"
 *                   userId: "507f1f77bcf86cd799439012"
 *                   isOnline: true
 *                   lastActiveAt: "2024-01-01T12:00:00.000Z"
 *                   createdAt: "2024-01-01T12:00:00.000Z"
 *                   updatedAt: "2024-01-01T12:00:00.000Z"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Unauthorized"
 *               message: "User ID not found in token"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Internal server error"
 *               message: "Failed to set user online status"
 */
router.post('/online', authMiddleware, setOnline);

/**
 * @openapi
 * /api/presence/offline:
 *   post:
 *     summary: Set current user offline status
 *     description: Marks the authenticated user as offline and updates their last active timestamp
 *     tags:
 *       - Presence
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User successfully set offline
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               message: "User set offline"
 *               data:
 *                 - _id: "507f1f77bcf86cd799439011"
 *                   userId: "507f1f77bcf86cd799439012"
 *                   isOnline: false
 *                   lastActiveAt: "2024-01-01T12:00:00.000Z"
 *                   createdAt: "2024-01-01T12:00:00.000Z"
 *                   updatedAt: "2024-01-01T12:00:00.000Z"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Unauthorized"
 *               message: "User ID not found in token"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Internal server error"
 *               message: "Failed to set user offline status"
 */
router.post('/offline', authMiddleware, setOffline);

/**
 * @openapi
 * /api/presence/me:
 *   get:
 *     summary: Get current user's presence status
 *     description: Retrieves the online/offline status for the authenticated user
 *     tags:
 *       - Presence
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user's presence status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               message: "My presence fetched"
 *               data:
 *                 - _id: "507f1f77bcf86cd799439011"
 *                   userId: "507f1f77bcf86cd799439012"
 *                   isOnline: true
 *                   lastActiveAt: "2024-01-01T12:00:00.000Z"
 *                   createdAt: "2024-01-01T12:00:00.000Z"
 *                   updatedAt: "2024-01-01T12:00:00.000Z"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Unauthorized"
 *               message: "User ID not found in token"
 *       404:
 *         description: Presence not found for current user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Presence not found"
 *               message: "No presence record found for current user"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Internal server error"
 *               message: "Failed to retrieve current user presence status"
 */
router.get('/me', authMiddleware, getMyPresence);

/**
 * @openapi
 * /api/presence/bulk:
 *   get:
 *     summary: Get presence status for multiple users
 *     description: Retrieves the online/offline status for multiple users at once
 *     tags:
 *       - Presence
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userIds
 *         required: true
 *         description: Comma-separated list of user IDs
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}(,[0-9a-fA-F]{24})*$'
 *         example: "507f1f77bcf86cd799439012,507f1f77bcf86cd799439013"
 *     responses:
 *       200:
 *         description: Presence status retrieved successfully for all users
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               message: "Bulk presence fetched"
 *               data:
 *                 - _id: "507f1f77bcf86cd799439011"
 *                   userId: "507f1f77bcf86cd799439012"
 *                   isOnline: true
 *                   lastActiveAt: "2024-01-01T12:00:00.000Z"
 *                   createdAt: "2024-01-01T12:00:00.000Z"
 *                   updatedAt: "2024-01-01T12:00:00.000Z"
 *                 - _id: "507f1f77bcf86cd799439014"
 *                   userId: "507f1f77bcf86cd799439013"
 *                   isOnline: false
 *                   lastActiveAt: "2024-01-01T11:00:00.000Z"
 *                   createdAt: "2024-01-01T11:00:00.000Z"
 *                   updatedAt: "2024-01-01T11:00:00.000Z"
 *       400:
 *         description: Bad request - missing or invalid userIds
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Missing userIds"
 *               message: "User IDs are required to get bulk presence status"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Unauthorized"
 *               message: "User ID not found in token"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Internal server error"
 *               message: "Failed to retrieve bulk presence status"
 */
router.get('/bulk', authMiddleware, getBulkPresence);

/**
 * @openapi
 * /api/presence/{userId}:
 *   get:
 *     summary: Get user presence status
 *     description: Retrieves the online/offline status and last active time for a specific user
 *     tags:
 *       - Presence
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: User ID to get presence status for
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         example: "507f1f77bcf86cd799439012"
 *     responses:
 *       200:
 *         description: Presence status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *             example:
 *               message: "Presence fetched"
 *               data:
 *                 - _id: "507f1f77bcf86cd799439011"
 *                   userId: "507f1f77bcf86cd799439012"
 *                   isOnline: true
 *                   lastActiveAt: "2024-01-01T12:00:00.000Z"
 *                   createdAt: "2024-01-01T12:00:00.000Z"
 *                   updatedAt: "2024-01-01T12:00:00.000Z"
 *       400:
 *         description: Bad request - missing or invalid userId
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Invalid userId format"
 *               message: "User ID must be a valid MongoDB ObjectId"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Unauthorized"
 *               message: "User ID not found in token"
 *       404:
 *         description: Presence not found for the specified user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Presence not found"
 *               message: "No presence record found for the specified user"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: "Internal server error"
 *               message: "Failed to retrieve user presence status"
 */
router.get('/:userId', authMiddleware, getPresence);

export default router;
