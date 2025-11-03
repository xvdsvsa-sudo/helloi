import { Router, Request, Response } from 'express';
import { db } from '../db';
import { notifications } from '@shared/schema';
import { requireAuth } from '../auth';
import { eq, desc, and } from 'drizzle-orm';

const router = Router();

// Get user notifications
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { unreadOnly } = req.query;

    let userNotifications;
    if (unreadOnly === 'true') {
      userNotifications = await db
        .select()
        .from(notifications)
        .where(and(eq(notifications.userId, user.id), eq(notifications.isRead, false)))
        .orderBy(desc(notifications.createdAt))
        .limit(50);
    } else {
      userNotifications = await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, user.id))
        .orderBy(desc(notifications.createdAt))
        .limit(50);
    }

    res.json({ notifications: userNotifications });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.put('/:id/read', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const notificationId = parseInt(req.params.id);

    const [notification] = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, user.id)))
      .limit(1);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    const [updated] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, notificationId))
      .returning();

    res.json({ notification: updated });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'Failed to update notification' });
  }
});

// Mark all as read
router.put('/read-all', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;

    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, user.id), eq(notifications.isRead, false)));

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all as read:', error);
    res.status(500).json({ message: 'Failed to update notifications' });
  }
});

// Create notification (internal use)
export async function createNotification(
  userId: number,
  title: string,
  message: string,
  type: string,
  link?: string
) {
  await db.insert(notifications).values({
    userId,
    title,
    message,
    type,
    link: link || null,
  });
}

// Delete notification
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const notificationId = parseInt(req.params.id);

    const [notification] = await db
      .select()
      .from(notifications)
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, user.id)))
      .limit(1);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    await db.delete(notifications).where(eq(notifications.id, notificationId));

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ message: 'Failed to delete notification' });
  }
});

export default router;
