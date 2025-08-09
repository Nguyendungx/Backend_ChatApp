

import { Router } from 'express';
import { sendFriendRequest, acceptFriendRequest, rejectFriendRequest, getContacts } from '../controllers/friend.controller';
const router = Router();

/**
 * @swagger
 * /api/friends/request:
 *   post:
 *     summary: Send a friend request
 *     tags: [Friends]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               from:
 *                 type: string
 *               to:
 *                 type: string
 *     responses:
 *       200:
 *         description: Friend request sent
 *       400:
 *         description: Missing from or to
 *       409:
 *         description: Request already sent
 */
router.post('/request', sendFriendRequest);

/**
 * @swagger
 * /api/friends/request/{requestId}/accept:
 *   post:
 *     summary: Accept a friend request
 *     tags: [Friends]
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Friend request accepted
 *       404:
 *         description: Request not found
 *       400:
 *         description: Request already handled
 */
router.post('/request/:requestId/accept', acceptFriendRequest);

/**
 * @swagger
 * /api/friends/request/{requestId}/reject:
 *   post:
 *     summary: Reject a friend request
 *     tags: [Friends]
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Friend request rejected
 *       404:
 *         description: Request not found
 *       400:
 *         description: Request already handled
 */
router.post('/request/:requestId/reject', rejectFriendRequest);

/**
 * @swagger
 * /api/friends/contacts:
 *   get:
 *     summary: Get user's contacts
 *     tags: [Friends]
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Contacts fetched
 *       400:
 *         description: Missing userId
 */
router.get('/contacts', getContacts);

export default router;
