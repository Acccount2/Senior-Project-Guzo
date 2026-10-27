import Tour from "../../models/Destinations/Tour.js";
import Package from "../../models/Destinations/Package.js";
import TourDeparture from "../../models/Destinations/TourDeparture.js";
import mongoose from "mongoose";

export const getTours = async (req, res) => {
  try {
    const { destination, minPrice, maxPrice, search, duration, category } = req.query;

    const filter = { isActive: true };

    if (destination && mongoose.Types.ObjectId.isValid(destination)) {
      filter.destination = destination;
    }
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    // Find tours based on initial filters
    let tours = await Tour.find(filter)
      .populate("destination", "name region images")
      .populate("category", "name")
      .lean();

    const tourIds = tours.map(t => t._id);

    const packages = await Package.find({ tour: { $in: tourIds } })
        .populate('provider', 'companyName logo')
        .lean();

    const packagesByTour = packages.reduce((acc, pkg) => {
        if (!acc[pkg.tour]) {
            acc[pkg.tour] = [];
        }
        acc[pkg.tour].push(pkg);
        return acc;
    }, {});

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Filter packages and attach available departures
    tours = await Promise.all(tours.map(async (tour) => {
      tour.packages = packagesByTour[tour._id] || [];
      tour.packages = await Promise.all(tour.packages.map(async (pkg) => {
        // Apply price and duration filters to packages
        if (minPrice && pkg.price < Number(minPrice)) return null;
        if (maxPrice && pkg.price > Number(maxPrice)) return null;
        if (duration && pkg.duration !== duration) return null;

        const departures = await TourDeparture.find({
          package: pkg._id,
          date: { $gte: today },
          status: 'available',
          slots_available: { $gt: 0 } // Only show departures with available slots
        }).sort('date');

        if (departures.length > 0) {
          return { ...pkg, departures };
        } else {
          return null; // Package has no available future departures
        }
      }));
      tour.packages = tour.packages.filter(pkg => pkg !== null);
      return tour;
    }));

    // Filter out tours that have no available packages after filtering
    tours = tours.filter(tour => tour.packages.length > 0);

    res.json({ success: true, data: tours });
  } catch (err) {
    console.error("Error fetching tours:", err);
    res.status(500).json({ success: false, message: "Error fetching tours", error: err.message });
  }
};

export const getTourById = async (req, res) => {
  try {
    const tour = await Tour.findById(req.params.id)
      .populate("destination", "name region images")
      .populate("category", "name")
      .lean();

    if (!tour) return res.status(404).json({ success: false, message: "Tour not found" });

    const packages = await Package.find({ tour: tour._id })
        .populate('provider', 'companyName logo')
        .lean();

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    tour.packages = await Promise.all(packages.map(async (pkg) => {
      const departures = await TourDeparture.find({
        package: pkg._id,
        date: { $gte: today },
        status: 'available',
        slots_available: { $gt: 0 }
      }).sort('date');
      return { ...pkg, departures };
    }));

    res.json({ success: true, data: tour });
  } catch (err) {
    console.error("Error fetching tour by ID:", err);
    res.status(500).json({ success: false, message: "Error fetching tour", error: err.message });
  }
};