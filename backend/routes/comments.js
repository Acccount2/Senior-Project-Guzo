import express from 'express';
import Comment from '../models/Comment.js';
import auth from '../middleware/auth.js';
const router = express.Router();

// list comments for a post
router.get('/:postId', async (req,res)=>{
  const comments = await Comment.find({ postId: req.params.postId, isDeleted: false })
    .sort({ createdAt: -1 }).lean();
  res.json(comments);
});

// create comment (AUTH-ONLY to reduce spam)
router.post('/:postId', auth, async (req,res)=>{
  const { content, parentId } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ error: 'Empty' });
  const c = await Comment.create({
    postId: req.params.postId,
    userId: req.user.id,
    parentId: parentId || null,
    content
  });
  res.status(201).json(c);
});

export default router;
