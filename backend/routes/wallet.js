import express from 'express';
import auth from '../middleware/auth.js';
import WalletTx from '../models/WalletTx.js';
import User from '../models/users/UserModel.js';
import mongoose from 'mongoose';
const router = express.Router();

// Simple credit for demo (admin or system only in real life)
router.post('/credit', auth, async (req,res)=>{
  const { amount } = req.body; // cents
  const session = await mongoose.startSession(); session.startTransaction();
  try {
    await WalletTx.create([{ userId: req.user.id, type: 'ADJUST', amount, status: 'COMPLETED' }], { session });
    await User.updateOne({ _id: req.user.id }, { $inc: { walletBalance: amount } }, { session });
    await session.commitTransaction();
    const u = await User.findById(req.user.id).lean();
    res.json({ walletBalance: u.walletBalance });
  } catch (e) {
    await session.abortTransaction();
    res.status(400).json({ error: e.message });
  } finally { session.endSession(); }
});

router.get('/me', auth, async (req,res)=>{
  const user = await User.findById(req.user.id).lean();
  const txs = await WalletTx.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50).lean();
  res.json({ balance: user.walletBalance, rewardPoints: user.rewardPoints, txs });
});

export default router;
