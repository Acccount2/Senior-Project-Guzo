import express from 'express';
import Destination from '../models/Destination.js';
import auth from '../middleware/auth.js';
const router = express.Router();

router.get('/', async (req,res)=>{
const dests = await Destination.find().sort({ name: 1 }).lean();
res.json(dests);
});

// (Optional admin) create seed items
router.post('/', auth, async (req,res)=>{
  // TODO: check admin role
const d = await Destination.create(req.body);
res.status(201).json(d);
});

export default router;
