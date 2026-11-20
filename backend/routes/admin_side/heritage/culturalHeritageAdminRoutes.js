// Route module for admin cultural heritage management.
// Mounted under /api/admin and serves the cultural heritage endpoints.
// Every handler requires an authenticated admin and several accept image uploads.

import express from "express";
import CulturalHeritage from "../../../models/heritage/CulturalHeritage.js";
import { protect, restrictTo } from "../../../middleware/auth.js";
import uploadHeritage from "../../../middleware/uploadHeritage.js";

const router = express.Router();

// Guard every route in this file with the admin check
router.use(protect, restrictTo("admin"));

// Read a single cultural heritage item by its identifier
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

// Create a cultural heritage item. Uploaded images are mapped to stored urls
// and the json fields are parsed from the multipart body.
router.post("/", uploadHeritage.array("images", 10), async (req, res) => {
  try {
    const images = req.files ? req.files.map(file => ({
      url: file.path, // Cloudinary url for the uploaded file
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

// Update a cultural heritage item. The body is json so only text and data
// fields are written while the uploaded files are not processed here.
router.put("/:id", uploadHeritage.array("images", 10), async (req, res) => {
  try {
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

// Remove a cultural heritage item by its identifier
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

// Flip the published flag of a cultural heritage item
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

// Flip the featured flag of a cultural heritage item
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
