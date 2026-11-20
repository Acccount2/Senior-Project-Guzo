// Public cultural heritage routes.
// They list published cultural heritage items and return a single item by id.

import express from "express";
import CulturalHeritage from "../../../models/heritage/CulturalHeritage.js";

const router = express.Router();

// List cultural heritage items with optional filters for category, region,
// featured flag, search text and pagination.
router.get("/", async (req, res) => {
  try {
    const { category, region, featured, page = 1, limit = 10, search, all } = req.query;

    const query = {};
    if (all !== 'true') {
      query.isPublished = true;
    }
    if (category) query.category = category;
    if (region) query.region = region;
    if (featured) query.featured = featured === "true";
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { subtitle: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } }
      ];
    }

    const culturalHeritage = await CulturalHeritage.find(query)
      .sort({ priority: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select("-detailedDescription -itinerary -practicalInfo");

    const total = await CulturalHeritage.countDocuments(query);

    res.json({
      culturalHeritage,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Return a single published cultural heritage item by id.
router.get("/:id", async (req, res) => {
  try {
    const culturalHeritage = await CulturalHeritage.findOne({
      _id: req.params.id,
      isPublished: true,
    });

    if (!culturalHeritage) {
      return res.status(404).json({ message: "Cultural heritage item not found" });
    }

    res.json(culturalHeritage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
