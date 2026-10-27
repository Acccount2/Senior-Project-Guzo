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
    debugTours();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

async function debugTours() {
  try {
    // Check tours
    const allTours = await Tour.find({}).lean();
    console.log("\n========== ALL TOURS ==========");
    console.log(`Total tours: ${allTours.length}`);
    console.log(JSON.stringify(allTours, null, 2));

    // Check packages
    const allPackages = await Package.find({}).lean();
    console.log("\n========== ALL PACKAGES ==========");
    console.log(`Total packages: ${allPackages.length}`);
    console.log(JSON.stringify(allPackages, null, 2));

    // Check departures
    const allDepartures = await TourDeparture.find({}).lean();
    console.log("\n========== ALL DEPARTURES ==========");
    console.log(`Total departures: ${allDepartures.length}`);
    console.log(JSON.stringify(allDepartures, null, 2));

    // Check for active tours with packages
    const activeTours = await Tour.find({ isActive: true }).lean();
    console.log("\n========== ACTIVE TOURS ==========");
    console.log(`Total active tours: ${activeTours.length}`);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const tour of activeTours) {
      const packages = await Package.find({ tour: tour._id }).lean();
      console.log(`\nTour: ${tour.title} (${tour._id})`);
      console.log(`  - Packages: ${packages.length}`);

      for (const pkg of packages) {
        const departures = await TourDeparture.find({
          package: pkg._id,
          date: { $gte: today },
          status: 'available',
          slots_available: { $gt: 0 }
        }).lean();
        console.log(`    - Package: ${pkg._id} (Price: ${pkg.price}, Duration: ${pkg.duration})`);
        console.log(`      - Available departures: ${departures.length}`);
        
        // Show all departures for this package (regardless of filters)
        const allPkg = await TourDeparture.find({ package: pkg._id }).lean();
        console.log(`      - Total departures: ${allPkg.length}`);
        allPkg.forEach(dep => {
          console.log(`        - Date: ${dep.date}, Status: ${dep.status}, Slots: ${dep.slots_available}`);
        });
      }
    }

    mongoose.connection.close();
  } catch (err) {
    console.error("Error during debug:", err);
    mongoose.connection.close();
  }
}
