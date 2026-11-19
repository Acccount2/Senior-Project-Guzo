import express from "express";
import CulturalHeritage from "../../../models/heritage/CulturalHeritage.js";
import { protect, restrictTo } from "../../../middleware/auth.js";
import uploadHeritage from "../../../middleware/uploadHeritage.js";

const router = express.Router();

// Middleware for all admin routes
router.use(protect, restrictTo("admin"));

// GET cultural heritage item by ID (admin)
router.get("/:id", async (req, res) => {
  try {
    const culturalHeritage = await CulturalHeritage.findById(req.params.id);
    if (!culturalHeritage) {
      return res.status(404).json({ message: "Cultural heritage item not found" });
    }
    res.json(culturalHeritage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create new cultural heritage item (admin)
router.post("/", uploadHeritage.array("images", 10), async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({
      url: file.path, // Use the path from Cloudinary
      caption: req.body.imageCaptions ? req.body.imageCaptions[file.filename] : ""
    })) : [];

    const culturalHeritage = new CulturalHeritage({
      ...req.body,
      images,
      itinerary: JSON.parse(req.body.itinerary || "[]"),
      exactDates: JSON.parse(req.body.exactDates || "[]"),
      tags: JSON.parse(req.body.tags || "[]"),
      relatedExperiences: JSON.parse(req.body.relatedExperiences || "[]"),
      practicalInfo: JSON.parse(req.body.practicalInfo || "{}")
    });

    await culturalHeritage.save();
    res.status(201).json(culturalHeritage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update cultural heritage item (admin)
router.put("/:id", uploadHeritage.array("images", 10), async (req, res) => {
  // Since the frontend sends JSON for updates, we don't need uploadHeritage middleware here
  // If you want to support image uploads on update, it requires a more complex flow.
  // For now, we assume updates are for text/data fields.
  try {
    // The body is already parsed as JSON because of express.json() middleware
    const updates = req.body;

    const culturalHeritage = await CulturalHeritage.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!culturalHeritage) {
      return res.status(404).json({ message: "Cultural heritage item not found" });
    }

    res.json(culturalHeritage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE cultural heritage item (admin)
router.delete("/:id", async (req, res) => {
  try {
    const culturalHeritage = await CulturalHeritage.findByIdAndDelete(req.params.id);
    if (!culturalHeritage) {
      return res.status(404).json({ message: "Cultural heritage item not found" });
    }
    res.json({ message: "Cultural heritage item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH toggle publish status (admin)
router.patch("/:id/publish", async (req, res) => {
  try {
    const culturalHeritage = await CulturalHeritage.findById(req.params.id);
    if (!culturalHeritage) {
      return res.status(404).json({ message: "Cultural heritage item not found" });
    }

    culturalHeritage.isPublished = !culturalHeritage.isPublished;
    await culturalHeritage.save();

    res.json({
      message: `Cultural heritage item ${culturalHeritage.isPublished ? "published" : "unpublished"}`,
      isPublished: culturalHeritage.isPublished
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH toggle featured status (admin)
router.patch("/:id/feature", async (req, res) => {
  try {
    const culturalHeritage = await CulturalHeritage.findById(req.params.id);
    if (!culturalHeritage) {
      return res.status(404).json({ message: "Cultural heritage item not found" });
    }

    culturalHeritage.featured = !culturalHeritage.featured;
    await culturalHeritage.save();

    res.json({
      message: `Cultural heritage item ${culturalHeritage.featured ? "featured" : "unfeatured"}`,
      featured: culturalHeritage.featured
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
