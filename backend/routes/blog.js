import express from 'express';
import BlogPost from '../models/BlogPost.js';
import auth from '../middleware/auth.js';
const router = express.Router();

router.get('/', async (req,res)=>{
  const posts = await BlogPost.find({ published: true }).sort({ publishedAt: -1 }).lean();
  res.json(posts);
});
router.get('/:slug', async (req,res)=>{
  const post = await BlogPost.findOne({ slug: req.params.slug, published: true }).lean();
  if (!post) return res.status(404).json({ error: 'Not found' });
  res.json(post);
});

// (Optional admin) create/update
router.post('/', auth, async (req,res)=>{
  const p = await BlogPost.create(req.body);
  res.status(201).json(p);
});

export default router;
