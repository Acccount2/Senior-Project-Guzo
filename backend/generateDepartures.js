import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Tour from './models/Destinations/Tour.js';
import Package from './models/Destinations/Package.js';
import TourDeparture from './models/Destinations/TourDeparture.js';
//import connectDB from './config/db.js';

dotenv.config();
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const generateDepartures = async () => {
  try {
    console.log('Starting departure generation...');

    const packages = await Package.find().populate('tour');

    if (packages.length === 0) {
      console.log('No packages found to generate departures for.');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    const sixMonthsFromNow = new Date();
    sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);

    for (const pkg of packages) {
      const { _id: packageId, tour, maxGroupSize } = pkg;
      const tourId = tour._id;
      // Wipe old departures for this package
      await TourDeparture.deleteMany({ package: packageId });
      const departures = [];
      // Start from a random day in the next week
      let startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      const randomOffset = Math.floor(Math.random() * 7); // 0-6 days
      startDate.setDate(startDate.getDate() + randomOffset);

      // Use a 6-month window
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 6);

      let currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        // Randomize status for realism
        const statusOptions = ['available', 'fully_booked', 'cancelled'];
        let status = 'available';
        const rand = Math.random();
        if (rand > 0.85) status = 'cancelled';
        else if (rand > 0.7) status = 'fully_booked';

        // Randomize slots between minGroupSize and maxGroupSize
        const minSlots = pkg.minGroupSize || 1;
        const slots = minSlots + Math.floor(Math.random() * (maxGroupSize - minSlots + 1));

        // Randomize day of week for next departure (simulate variable schedule)
        const nextOffset = Math.floor(Math.random() * 7) + 1; // 1-7 days
        departures.push({
          package: packageId,
          tour: tourId,
          date: new Date(currentDate),
          slots_available: slots,
          status,
        });
        // Next random day
        currentDate.setDate(currentDate.getDate() + nextOffset);
      }
      // Insert new departures
      let createdDepartures = [];
      if (departures.length > 0) {
        createdDepartures = await TourDeparture.insertMany(departures);
      }
      // Collect all departure IDs for this package
      const allDepartures = await TourDeparture.find({ package: packageId }, '_id');
      const departureIds = allDepartures.map(dep => dep._id);
      await Package.findByIdAndUpdate(packageId, { $set: { departures: departureIds } });
      console.log(`Package ${pkg.name}: ${departureIds.length} departures (new: ${createdDepartures.length})`);
    }

    console.log('Departure generation completed.');
  } catch (error) {
    console.error('Error generating departures:', error);
  } finally {
    mongoose.connection.close();
  }
};

connectDB().then(() => generateDepartures());
