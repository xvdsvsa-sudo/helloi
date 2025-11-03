import { Router, Request, Response } from 'express';
import { db } from '../db';
import { communityPosts, postLikes, postReplies } from '@shared/schema';
import { requireAuth } from '../auth';
import { eq, desc, and } from 'drizzle-orm';

const router = Router();

// Get all posts
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { category, limit = 50 } = req.query;

    let query = db.select().from(communityPosts);

    if (category) {
      query = query.where(eq(communityPosts.category, category as any));
    }

    const posts = await query
      .orderBy(desc(communityPosts.isPinned), desc(communityPosts.createdAt))
      .limit(parseInt(limit as string));

    res.json({ posts });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ message: 'Failed to fetch posts' });
  }
});

// Get post by ID with replies
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const postId = parseInt(req.params.id);

    const [post] = await db
      .select()
      .from(communityPosts)
      .where(eq(communityPosts.id, postId))
      .limit(1);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const replies = await db
      .select()
      .from(postReplies)
      .where(eq(postReplies.postId, postId))
      .orderBy(postReplies.createdAt);

    res.json({ post, replies });
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ message: 'Failed to fetch post' });
  }
});

// Create post
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const { title, content, category = 'general' } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const [newPost] = await db
      .insert(communityPosts)
      .values({
        authorId: user.id,
        title,
        content,
        category,
      })
      .returning();

    res.status(201).json({ post: newPost });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ message: 'Failed to create post' });
  }
});

// Update post
router.put('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const postId = parseInt(req.params.id);
    const { title, content, category } = req.body;

    // Verify ownership
    const [post] = await db
      .select()
      .from(communityPosts)
      .where(and(eq(communityPosts.id, postId), eq(communityPosts.authorId, user.id)))
      .limit(1);

    if (!post) {
      return res.status(404).json({ message: 'Post not found or unauthorized' });
    }

    const [updatedPost] = await db
      .update(communityPosts)
      .set({
        title,
        content,
        category,
        updatedAt: new Date(),
      })
      .where(eq(communityPosts.id, postId))
      .returning();

    res.json({ post: updatedPost });
  } catch (error) {
    console.error('Error updating post:', error);
    res.status(500).json({ message: 'Failed to update post' });
  }
});

// Delete post
router.delete('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const postId = parseInt(req.params.id);

    // Verify ownership or admin
    const [post] = await db
      .select()
      .from(communityPosts)
      .where(eq(communityPosts.id, postId))
      .limit(1);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.authorId !== user.id && user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await db.delete(communityPosts).where(eq(communityPosts.id, postId));

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    res.status(500).json({ message: 'Failed to delete post' });
  }
});

// Like/unlike post
router.post('/:id/like', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const postId = parseInt(req.params.id);

    // Check if already liked
    const existingLike = await db
      .select()
      .from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, user.id)))
      .limit(1);

    if (existingLike.length > 0) {
      // Unlike
      await db
        .delete(postLikes)
        .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, user.id)));

      await db
        .update(communityPosts)
        .set({ likes: db.$count(postLikes, eq(postLikes.postId, postId)) as any })
        .where(eq(communityPosts.id, postId));

      res.json({ liked: false });
    } else {
      // Like
      await db.insert(postLikes).values({
        postId,
        userId: user.id,
      });

      await db
        .update(communityPosts)
        .set({ likes: db.$count(postLikes, eq(postLikes.postId, postId)) as any })
        .where(eq(communityPosts.id, postId));

      res.json({ liked: true });
    }
  } catch (error) {
    console.error('Error liking post:', error);
    res.status(500).json({ message: 'Failed to like post' });
  }
});

// Add reply to post
router.post('/:id/reply', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    const postId = parseInt(req.params.id);
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Content is required' });
    }

    const [reply] = await db
      .insert(postReplies)
      .values({
        postId,
        authorId: user.id,
        content,
      })
      .returning();

    // Update reply count
    await db
      .update(communityPosts)
      .set({ replies: db.$count(postReplies, eq(postReplies.postId, postId)) as any })
      .where(eq(communityPosts.id, postId));

    res.status(201).json({ reply });
  } catch (error) {
    console.error('Error adding reply:', error);
    res.status(500).json({ message: 'Failed to add reply' });
  }
});

export default router;
