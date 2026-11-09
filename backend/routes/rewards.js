import express from 'express';
import auth from '../middleware/auth.js';
import User from '../models/users/UserModel.js';
import WalletTx from '../models/WalletTx.js';
import mongoose from 'mongoose';
const router = express.Router();

// Example: 100 points => 1 birr
const POINTS_TO_BIRR = 100;

router.post('/convert', auth, async (req,res)=>{
  const { pointsToConvert } = req.body;
  if (!pointsToConvert || pointsToConvert <= 0) return res.status(400).json({ error: 'Invalid' });

  const session = await mongoose.startSession(); session.startTransaction();
  try {
    const user = await User.findById(req.user.id).session(session);
    if (!user || user.rewardPoints < pointsToConvert) throw new Error('Not enough points');

    const birr = pointsToConvert / POINTS_TO_BIRR;
    const cents = Math.round(birr * 100);

    user.rewardPoints -= pointsToConvert;
    user.walletBalance += cents;
    await user.save({ session });

    await WalletTx.create([{
      userId: user._id, type: 'REWARD', amount: cents, status: 'COMPLETED',
      meta: { convertedPoints: pointsToConvert, rate: POINTS_TO_BIRR }
    }], { session });

    await session.commitTransaction();
    res.json({ newBalance: user.walletBalance, newPoints: user.rewardPoints });
  } catch (e) {
    await session.abortTransaction();
    res.status(400).json({ error: e.message });
  } finally { session.endSession(); }
});

export default router;
