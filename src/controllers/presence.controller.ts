
import { Request, Response } from 'express';
import { PresenceModel } from '../models/presence.model';

// Extend Request interface to include userId from auth middleware
interface AuthenticatedRequest extends Request {
  userId?: string;
}

export async function setOnline(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    
    // Validate that userId exists from token
    if (!userId) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'User ID not found in token'
      });
    }

    // Find existing presence or create new one
    let presence = await PresenceModel.findOne({ userId });
    
    if (!presence) {
      presence = await PresenceModel.create({ 
        userId, 
        isOnline: true, 
        lastActiveAt: new Date() 
      });
    } else {
      presence.isOnline = true;
      presence.lastActiveAt = new Date();
      await presence.save();
    }

    res.status(200).json({ 
      message: 'User set online', 
      data: [presence] 
    });
  } catch (error) {
    console.error('Error in setOnline:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to set user online status'
    });
  }
}

export async function setOffline(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    
    // Validate that userId exists from token
    if (!userId) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'User ID not found in token'
      });
    }

    // Find existing presence or create new one
    let presence = await PresenceModel.findOne({ userId });
    
    if (!presence) {
      presence = await PresenceModel.create({ 
        userId, 
        isOnline: false, 
        lastActiveAt: new Date() 
      });
    } else {
      presence.isOnline = false;
      presence.lastActiveAt = new Date();
      await presence.save();
    }

    res.status(200).json({ 
      message: 'User set offline', 
      data: [presence] 
    });
  } catch (error) {
    console.error('Error in setOffline:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to set user offline status'
    });
  }
}

export async function getPresence(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId: targetUserId } = req.params;
    const currentUserId = req.userId;
    
    // Validate that current user is authenticated
    if (!currentUserId) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'User ID not found in token'
      });
    }

    // Validate target userId format (basic MongoDB ObjectId validation)
    if (!targetUserId || !/^[0-9a-fA-F]{24}$/.test(targetUserId)) {
      return res.status(400).json({ 
        error: 'Invalid userId format',
        message: 'User ID must be a valid MongoDB ObjectId'
      });
    }

    // Find presence record
    const presence = await PresenceModel.findOne({ userId: targetUserId });
    
    if (!presence) {
      return res.status(404).json({ 
        error: 'Presence not found',
        message: 'No presence record found for the specified user'
      });
    }

    res.status(200).json({ 
      message: 'Presence fetched', 
      data: [presence] 
    });
  } catch (error) {
    console.error('Error in getPresence:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve user presence status'
    });
  }
}

export async function getBulkPresence(req: AuthenticatedRequest, res: Response) {
  try {
    const { userIds } = req.query;
    const currentUserId = req.userId;
    
    // Validate that current user is authenticated
    if (!currentUserId) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'User ID not found in token'
      });
    }

    // Validate required fields
    if (!userIds) {
      return res.status(400).json({ 
        error: 'Missing userIds',
        message: 'User IDs are required to get bulk presence status'
      });
    }

    // Parse and validate userIds
    const userIdArray = (userIds as string).split(',').map(id => id.trim());
    
    // Validate each userId format
    for (const userId of userIdArray) {
      if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
        return res.status(400).json({ 
          error: 'Invalid userId format',
          message: `User ID ${userId} must be a valid MongoDB ObjectId`
        });
      }
    }

    // Find presence records for all users
    const presences = await PresenceModel.find({ 
      userId: { $in: userIdArray } 
    });

    res.status(200).json({ 
      message: 'Bulk presence fetched', 
      data: presences 
    });
  } catch (error) {
    console.error('Error in getBulkPresence:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve bulk presence status'
    });
  }
}

// New function to get current user's own presence
export async function getMyPresence(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.userId;
    
    // Validate that userId exists from token
    if (!userId) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'User ID not found in token'
      });
    }

    // Find presence record for current user
    const presence = await PresenceModel.findOne({ userId });
    
    if (!presence) {
      return res.status(404).json({ 
        error: 'Presence not found',
        message: 'No presence record found for current user'
      });
    }

    res.status(200).json({ 
      message: 'My presence fetched', 
      data: [presence] 
    });
  } catch (error) {
    console.error('Error in getMyPresence:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve current user presence status'
    });
  }
}
