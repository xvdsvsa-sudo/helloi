import { Router, Request, Response } from 'express';
import { db } from '../db';
import { resourceLibrary } from '@shared/schema';
import { requireAuth, requireTeacher } from '../auth';
import { eq, desc, or, like, and } from 'drizzle-orm';

const router = Router();

// Get all resources
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { subject, grade, type, search } = req.query;
    const user = req.user as any;

    let query = db.select().from(resourceLibrary);
    const conditions = [];

    // Filter by public or own resources
    if (user.role === 'student') {
      conditions.push(eq(resourceLibrary.isPublic, true));
    } else {
      conditions.push(
        or(eq(resourceLibrary.isPublic, true), eq(resourceLibrary.uploaderId, user.id))
      );
    }

    if (subject) {
      conditions.push(eq(resourceLibrary.subject, subject as string));
    }

    if (grade) {
      conditions.push(eq(resourceLibrary.grade, grade as string));
    }

    if (type) {
      conditions.push(eq(resourceLibrary.type, type as any));
    }

    if (search) {
      conditions.push(like(resourceLibrary.title, `%${search}%`));
    }

    const resources = await query.where(and(...conditions)).orderBy(desc(resourceLibrary.createdAt));

    res.json({ resources });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ message: 'Failed to fetch resources' });
  }
});

// Get resource by ID
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const resourceId = parseInt(req.params.id);

    const [resource] = await db
      .select()
      .from(resourceLibrary)
      .where(eq(resourceLibrary.id, resourceId))
      .limit(1);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Increment download count
    await db
      .update(resourceLibrary)
      .set({ downloads: (resource.downloads || 0) + 1 })
      .where(eq(resourceLibrary.id, resourceId));

    res.json({ resource });
  } catch (error) {
    console.error('Error fetching resource:', error);
    res.status(500).json({ message: 'Failed to fetch resource' });
  }
});

// Create resource
router.post('/', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { title, description, type, url, subject, grade, isPublic, tags } = req.body;

    if (!title || !type || !url) {
      return res.status(400).json({ message: 'Title, type, and URL are required' });
    }

    const [newResource] = await db
      .insert(resourceLibrary)
      .values({
        uploaderId: user.id,
        title,
        description,
        type,
        url,
        subject,
        grade,
        isPublic: isPublic !== false,
        tags: tags || null,
      })
      .returning();

    res.status(201).json({ resource: newResource });
  } catch (error) {
    console.error('Error creating resource:', error);
    res.status(500).json({ message: 'Failed to create resource' });
  }
});

// Update resource
router.put('/:id', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const resourceId = parseInt(req.params.id);
    const { title, description, type, url, subject, grade, isPublic, tags } = req.body;

    const [resource] = await db
      .select()
      .from(resourceLibrary)
      .where(eq(resourceLibrary.id, resourceId))
      .limit(1);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    if (resource.uploaderId !== user.id && user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const [updatedResource] = await db
      .update(resourceLibrary)
      .set({
        title,
        description,
        type,
        url,
        subject,
        grade,
        isPublic,
        tags,
        updatedAt: new Date(),
      })
      .where(eq(resourceLibrary.id, resourceId))
      .returning();

    res.json({ resource: updatedResource });
  } catch (error) {
    console.error('Error updating resource:', error);
    res.status(500).json({ message: 'Failed to update resource' });
  }
});

// Delete resource
router.delete('/:id', requireTeacher, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const resourceId = parseInt(req.params.id);

    const [resource] = await db
      .select()
      .from(resourceLibrary)
      .where(eq(resourceLibrary.id, resourceId))
      .limit(1);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    if (resource.uploaderId !== user.id && user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await db.delete(resourceLibrary).where(eq(resourceLibrary.id, resourceId));

    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Error deleting resource:', error);
    res.status(500).json({ message: 'Failed to delete resource' });
  }
});

export default router;
