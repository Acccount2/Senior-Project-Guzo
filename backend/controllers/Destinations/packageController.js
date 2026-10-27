import Package from '../../models/Destinations/Package.js';
import TourDeparture from '../../models/Destinations/TourDeparture.js';

// @desc    Get all packages
// @route   GET /api/admin/packages
// @access  Private/Admin
export const getAllPackages = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const query = search ? { name: { $regex: search, $options: 'i' } } : {};
    const skip = (page - 1) * limit;
    const [packages, total, totalActive] = await Promise.all([
      Package.find(query)
        .populate('tour', 'title destination')
        .populate('provider', 'companyName logo isActive rating')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Package.countDocuments(query),
      Package.countDocuments({ ...query, isActive: true })
    ]);

    // Fetch departures for each package and ensure isActive/isFeatured are present
    const packagesWithStatus = await Promise.all(packages.map(async pkg => {
      const departures = await TourDeparture.find({ package: pkg._id });
      return {
        ...pkg.toObject(),
        isActive: pkg.isActive === undefined ? true : pkg.isActive,
        isFeatured: pkg.isFeatured === undefined ? false : pkg.isFeatured,
        departures: departures
      };
    }));

    res.json({
      success: true,
      data: {
        packages: packagesWithStatus,
        total,
        totalActive,
        page: Number(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single package by ID
// @route   GET /api/admin/packages/:id
// @access  Private/Admin
export const getPackageById = async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id)
      .populate('tour', 'title destination')
      .populate('provider', 'companyName logo')
      .populate('departures');

    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    res.json({ success: true, data: pkg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new package
// @route   POST /api/admin/packages
// @access  Private/Admin
export const createPackage = async (req, res) => {
  try {
    // Separate departures from package data
    const { departures, ...packageData } = req.body;
    const newPackage = new Package(packageData);
    await newPackage.save();

    // If departures are provided, create them and store references
    let createdDepartures = [];
    if (Array.isArray(departures) && departures.length > 0) {
      for (const dep of departures) {
        // Avoid duplicate departures for same date
        const exists = await TourDeparture.findOne({ package: newPackage._id, date: new Date(dep.date) });
        if (!exists) {
          const newDeparture = new TourDeparture({
            package: newPackage._id,
            tour: newPackage.tour,
            date: new Date(dep.date),
            slots_available: dep.slots_available || newPackage.maxGroupSize,
            status: dep.status || 'available'
          });
          await newDeparture.save();
          createdDepartures.push(newDeparture);
          // Push reference to package.departures
          newPackage.departures.push(newDeparture._id);
        }
      }
      await newPackage.save(); // Save updated departures array
    }
    res.status(201).json({ success: true, data: newPackage, departures: createdDepartures });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update a package
// @route   PUT /api/admin/packages/:id
// @access  Private/Admin
export const updatePackage = async (req, res) => {
  try {
    // Separate departures from package data
    const { departures, ...packageData } = req.body;
    const updatedPackage = await Package.findByIdAndUpdate(
      req.params.id,
      packageData,
      { new: true, runValidators: true }
    );

    if (!updatedPackage) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    // If departures are provided, upsert them and update references
    let upsertedDepartures = [];
    if (Array.isArray(departures) && departures.length > 0) {
      for (const dep of departures) {
        // Upsert: update if exists, else create
        const filter = { package: updatedPackage._id, date: new Date(dep.date) };
        const update = {
          tour: updatedPackage.tour,
          slots_available: dep.slots_available || updatedPackage.maxGroupSize,
          status: dep.status || 'available'
        };
        const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
        const upserted = await TourDeparture.findOneAndUpdate(filter, update, opts);
        upsertedDepartures.push(upserted);
        // Add reference if not already present
        if (!updatedPackage.departures.includes(upserted._id)) {
          updatedPackage.departures.push(upserted._id);
        }
      }
      await updatedPackage.save();
    }
    res.json({ success: true, data: updatedPackage, departures: upsertedDepartures });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a package
// @route   DELETE /api/admin/packages/:id
// @access  Private/Admin
export const deletePackage = async (req, res) => {
  try {
    const deletedPackage = await Package.findByIdAndDelete(req.params.id);

    if (!deletedPackage) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }

    res.json({ success: true, message: 'Package deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all packages for a specific provider
// @route   GET /api/admin/packages/by-provider/:providerId
// @access  Private/Admin
export const getPackagesByProvider = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    if (!providerId) {
      return res.status(400).json({ success: false, message: 'Provider ID is required' });
    }

    const filter = { provider: providerId };

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [packages, total] = await Promise.all([
      Package.find(filter)
        .populate('tour', 'title destination')
        .populate('provider', 'companyName logo')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Package.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      data: {
        packages,
        total,
        page: Number(page),
        totalPages: Math.ceil(total / limit),
      }
    });
  } catch (err) {
    console.error("getPackagesByProvider err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all packages for a specific tour
// @route   GET /api/packages/by-tour/:tourId
// @access  Public
export const getPackagesByTour = async (req, res) => {
  try {
    const { tourId } = req.params;
    const { minPrice, maxPrice, difficulty, duration } = req.query;

    if (!tourId) {
      return res.status(400).json({ success: false, message: 'Tour ID is required' });
    }

    const filter = { tour: tourId };

    // Apply filters
    if (minPrice) filter.price = { ...(filter.price || {}), $gte: Number(minPrice) };
    if (maxPrice) filter.price = { ...(filter.price || {}), $lte: Number(maxPrice) };
    if (difficulty) filter.difficulty = difficulty;
    if (duration) filter.duration = duration;

    const packages = await Package.find(filter)
      .populate('tour', 'title destination')
      .populate('provider', 'companyName logo rating')
      .sort({ price: 1 });

    return res.json({
      success: true,
      data: packages
    });
  } catch (err) {
    console.error("getPackagesByTour err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};