// controllers/adminToursController.js
import Tour from "../../models/Destinations/Tour.js";
import { Parser } from "json2csv"; // install json2csv: npm i json2csv

// GET /api/admin/tours
export const getAdminTours = async (req, res) => {
  try {
    const {
      search,
      page = 1,
      limit = 10,
      destination,
      minPrice,
      maxPrice,
      difficulty,
      isActive,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = req.query;

    const filter = {};

    if (search) {
      // text search on title and description
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    if (destination) filter.destination = destination;
    if (typeof isActive !== "undefined" && isActive !== "") {
      // allow "true"/"false" strings or boolean
      filter.isActive = isActive === "true" || isActive === true;
    }

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    const [tours, total] = await Promise.all([
      Tour.find(filter)
        .populate("destination", "name region")
        .populate("category", "name")
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Tour.countDocuments(filter)
    ]);

    return res.json({
      success: true,
      data: {
        tours,
        total
      }
    });
  } catch (err) {
    console.error("getAdminTours err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

//Create tour
export const createTour = async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname, isPrimary: false })) : [];
    if (images.length > 0) {
      images[0].isPrimary = true;
    }

    const tourData = { ...req.body, images };
    const tour = new Tour(tourData);
    await tour.save();
    res.status(201).json({ success: true, data: tour });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/admin/tours/:id
export const getAdminTourById = async (req, res) => {
  try {
    const tour = await Tour.findById(req.params.id)
      .populate("destination", "name region")
      .populate("category", "name");
    if (!tour) return res.status(404).json({ success: false, message: "Tour not found" });
    return res.json({ success: true, data: tour });
  } catch (err) {
    console.error("getAdminTourById err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/admin/tours/:id (partial update)
export const updateAdminTour = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Only modify images if new files are uploaded or existingImages are sent
    if (req.files?.length > 0 || updates.existingImages) {
      const newImages = req.files ? req.files.map(file => ({ url: file.path, alt: file.originalname })) : [];
      const existingImages = updates.existingImages ? JSON.parse(updates.existingImages) : [];
      updates.images = [...existingImages, ...newImages];
    }
    // Clean up the payload regardless
    if ('existingImages' in updates) {
      delete updates.existingImages;
    }

    const updated = await Tour.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Tour not found" });
    }

    const tour = await Tour.findById(updated._id)
      .populate("destination", "name region")
      .populate("category", "name");

    return res.json({ success: true, data: tour });
  } catch (err) {
    console.error("updateAdminTour err:", err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE /api/admin/tours/:id
export const deleteAdminTour = async (req, res) => {
  try {
    const tour = await Tour.findByIdAndDelete(req.params.id);
    if (!tour) return res.status(404).json({ success: false, message: "Tour not found" });
    return res.json({ success: true, message: "Tour deleted successfully" });
  } catch (err) {
    console.error("deleteAdminTour err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/tours/export?format=csv (exports all tours based on filters)
export const exportAdminTours = async (req, res) => {
  try {
    const {
      search,
      destination,
      minPrice,
      maxPrice,
      difficulty,
      isActive,
      format = "csv"
    } = req.query;

    const filter = {};
    if (search) filter.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }];
    if (destination) filter.destination = destination;
    if (typeof isActive !== "undefined" && isActive !== "") filter.isActive = isActive === "true";

    const tours = await Tour.find(filter)
      .populate("destination", "name region")
      .populate("category", "name");

    if (format === "json") {
      return res.json({ success: true, data: tours });
    }

    // CSV export
    const rows = tours.map(t => ({
      id: t._id.toString(),
      title: t.title,
      destination: t.destination?.name || "",
      category: t.category?.name || "",
      isActive: t.isActive,
      isFeatured: t.isFeatured,
      createdAt: t.createdAt?.toISOString() || ""
    }));

    const parser = new Parser();
    const csv = parser.parse(rows);

    res.header("Content-Type", "text/csv");
    res.attachment("tours.csv");
    return res.send(csv);
  } catch (err) {
    console.error("exportAdminTours err:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};


// Get featured tours
export const getFeaturedTours = async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    
    const featuredTours = await Tour.find({
      isFeatured: true,
      isActive: true
    })
      .select('title description images destination category rating reviewCount') // Explicitly select images
      .populate('destination', 'name region images')
      .populate('category', 'name')
      .sort({ featuredOrder: -1, createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: featuredTours
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching featured tours', error: error.message });
  }
};

// Toggle featured status for a tour
export const toggleFeaturedTour = async (req, res) => {
  try {
    const { id } = req.params;
    const tour = await Tour.findById(id).select('isFeatured'); // Only fetch what's needed

    if (!tour) {
      return res.status(404).json({ success: false, message: 'Tour not found' });
    }

    const newFeaturedStatus = !tour.isFeatured;
    let featuredOrder = 0;
    
    // If featuring, set order to highest + 1, otherwise reset to 0
    if (newFeaturedStatus) {
      const highestFeatured = await Tour.findOne({ isFeatured: true })
        .sort({ featuredOrder: -1 });
      featuredOrder = highestFeatured ? highestFeatured.featuredOrder + 1 : 1;
    }

    // Use findByIdAndUpdate to prevent overwriting other fields
    const updatedTour = await Tour.findByIdAndUpdate(
      id,
      { 
        isFeatured: newFeaturedStatus,
        featuredOrder: featuredOrder
      },
      { new: true } // Return the updated document
    );

    const populatedTour = await Tour.findById(updatedTour._id)
      .populate('destination', 'name region images')
      .populate('category', 'name');

    res.json({
      success: true,
      data: populatedTour,
      message: `Tour ${newFeaturedStatus ? 'featured' : 'unfeatured'} successfully`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error toggling featured status', error: error.message });
  }
};

// Update featured order for tours
export const updateFeaturedOrder = async (req, res) => {
  try {
    const { tours } = req.body; // Array of { id, featuredOrder }

    const updatePromises = tours.map(({ id, featuredOrder }) =>
      Tour.findByIdAndUpdate(id, { featuredOrder }, { new: true })
    );

    await Promise.all(updatePromises);

    res.json({
      success: true,
      message: 'Featured order updated successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating featured order', error: error.message });
  }
};