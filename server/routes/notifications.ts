import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const unreadOnly = req.query.unread === 'true';
    const notifications = await prisma.notification.findMany({
      where: unreadOnly ? { read: false } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const unreadCount = await prisma.notification.count({ where: { read: false } });
    res.json({ items: notifications, unreadCount });
  } catch {
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

router.patch('/:id/read', async (req, res) => {
  try {
    const notification = await prisma.notification.update({
      where: { id: req.params.id },
      data: { read: true },
    });
    res.json(notification);
  } catch {
    res.status(400).json({ message: 'Failed to update notification' });
  }
});

router.patch('/read-all', async (_req, res) => {
  try {
    await prisma.notification.updateMany({ data: { read: true } });
    res.json({ success: true });
  } catch {
    res.status(400).json({ message: 'Failed to mark all as read' });
  }
});

export default router;
