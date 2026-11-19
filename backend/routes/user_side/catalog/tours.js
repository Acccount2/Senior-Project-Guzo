// // toursRoutes.js
// import express from "express";
// import Tour from "../../models/destinations/Tour.js";
// import mongoose from "mongoose";

// const router = express.Router();

// // GET /api/destinations/tours?destination=...
// router.get("/", async (req, res) => {
//   try {
//     const { destination, minPrice, maxPrice, search, duration } = req.query;

//     const filter = {};

//     if (destination && mongoose.Types.ObjectId.isValid(destination)) {
//       filter.destination = destination;
//     }
//     if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
//     if (maxPrice) filter.price = { ...filter.price, $lte: Number(maxPrice) };
//     if (search) filter.name = { $regex: search, $options: "i" };
//     if (duration) filter.duration = duration;

//     const tours = await Tour.find(filter).populate("destination", "name");
//     res.json({ success: true, data: tours });
//   } catch (err) {
//     res.status(500).json({ success: false, message: "Error fetching tours", error: err.message });
//   }
// });

// // GET /api/destinations/tours/:id
// router.get("/id/:id", async (req, res) => {
//   try {
//     const tour = await Tour.findById(req.params.id).populate("destination", "name");
//     if (!tour) return res.status(404).json({ success: false, message: "Tour not found" });
//     res.json({ success: true, data: tour });
//   } catch (err) {
//     res.status(500).json({ success: false, message: "Error fetching tour", error: err.message });
//   }
// });

// export default router;

import express from 'express';

import {
  getTours,
  getTourById,
} from '../../../controllers/user_side/catalog/tourController.js';

const router = express.Router();

router.get('/', getTours);
router.get('/id/:id', getTourById);


export default router;
