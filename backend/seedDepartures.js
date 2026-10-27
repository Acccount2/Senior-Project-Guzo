import mongoose from "mongoose";
import dotenv from "dotenv";
import Tour from "./models/Destinations/Tour.js";
import Package from "./models/Destinations/Package.js";
import TourDeparture from "./models/Destinations/TourDeparture.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log("Connected to MongoDB");
    seedDepartures();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

async function seedDepartures() {
  try {
    // Delete all old departures
    await TourDeparture.deleteMany({});
    console.log(`✅ Deleted all old departures`);

    // Get all packages
    const packages = await Package.find({}).lean();
    console.log(`Found ${packages.length} packages`);

    // Create departures for each package using UTC dates
    const newDepartures = [];
    let currentDate = new Date();
    currentDate.setUTCDate(currentDate.getUTCDate() + 1); // Start from tomorrow in UTC
    currentDate.setUTCHours(0, 0, 0, 0);

    for (const pkg of packages) {
      // Create 3 departures per package, one day apart
      for (let i = 0; i < 3; i++) {
        const departureDate = new Date(currentDate);
        departureDate.setUTCDate(departureDate.getUTCDate() + i);

        newDepartures.push({
          package: pkg._id,
          tour: pkg.tour,
          date: departureDate,
          slots_available: 12,
          status: 'available'
        });
      }
    }

    console.log(`Creating ${newDepartures.length} departures...`);
    
    const created = await TourDeparture.insertMany(newDepartures);
    console.log(`✅ Successfully created ${created.length} departures!`);
    
    const firstDate = new Date(Math.min(...created.map(d => d.date.getTime())));
    const lastDate = new Date(Math.max(...created.map(d => d.date.getTime())));
    console.log(`Date range: ${firstDate.toUTCString()} to ${lastDate.toUTCString()}`);

    mongoose.connection.close();
  } catch (err) {
    console.error("Error seeding departures:", err);
    mongoose.connection.close();
  }
}
