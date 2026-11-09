import mongoose from 'mongoose';
import User from '../models/users/UserModel.js';
import Itinerary from '../models/trip/Itinerary.js';

const seedTestData = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/explore_ethiopia', {
    useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({ _id: 'test_user_id' });
    await Itinerary.deleteMany({ user: 'test_user_id' });

    // Create test user
    const user = new User({
      _id: 'test_user_id',
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      password: 'password123',
      role: 'user'
    });
    await user.save();
    console.log('Test user created:', user._id);

    // Create test itinerary
    const itinerary = new Itinerary({
      user: 'test_user_id',
      name: 'Explore Addis',
      destinations: [],
      estimatedCost: { min: 0, max: 0, currency: 'ETB' }
    });
    await itinerary.save();
    console.log('Test itinerary created:', itinerary._id);

    console.log('Test data seeded successfully');
  } catch (err) {
    console.error('Error seeding test data:', err);
  } finally {
    mongoose.disconnect();
  }
};

seedTestData();