import mongoose from "mongoose";
import dotenv from "dotenv";
import TourDeparture from "./models/Destinations/TourDeparture.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log("Connected to MongoDB");
    updateDepartureDates();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

async function updateDepartureDates() {
  try {
    // Get all departures and group by package
    const departures = await TourDeparture.find({});
    console.log(`Found ${departures.length} departures to update`);

    // Delete all old departures
    await TourDeparture.deleteMany({});
    console.log(`✅ Deleted all old departures`);

    // Create new departures with future dates, with variety
    let futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1); // Start from tomorrow
    futureDate.setHours(0, 0, 0, 0);

    const departuresByPackage = {};
    for (const dep of departures) {
      const pkgKey = dep.package.toString();
      if (!departuresByPackage[pkgKey]) {
        departuresByPackage[pkgKey] = [];
      }
      departuresByPackage[pkgKey].push(dep);
    }

    const newDepartures = [];
    let dayOffset = 0;
    
    for (const [pkgId, pkgDepartures] of Object.entries(departuresByPackage)) {
      for (let i = 0; i < pkgDepartures.length; i++) {
        const newDate = new Date(futureDate);
        newDate.setDate(newDate.getDate() + dayOffset + i);
        
        newDepartures.push({
          package: pkgDepartures[i].package,
          tour: pkgDepartures[i].tour,
          date: newDate,
          slots_available: pkgDepartures[i].slots_available,
          status: 'available'
        });
      }
      dayOffset += pkgDepartures.length;
    }

    const created = await TourDeparture.insertMany(newDepartures);
    console.log(`✅ Created ${created.length} new departures with future dates`);
    console.log(`First departure: ${created[0].date}`);
    console.log(`Last departure: ${created[created.length - 1].date}`);

    mongoose.connection.close();
  } catch (err) {
    console.error("Error updating departures:", err);
    mongoose.connection.close();
  }
}
