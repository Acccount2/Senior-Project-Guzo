// Route module for admin booking management.
// Mounted at /api/bookings and every handler requires an admin token.

import express from "express";
import { authenticate } from "../../../middleware/auth.js";
import {
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
  getBookingById
} from "../../../controllers/admin_side/bookings/bookingController.js";

const router = express.Router();

// Booking routes for reading and mutating records
router.get("/", authenticate, getAllBookings);

// Change the status of an existing booking
router.put("/:id/status", authenticate, updateBookingStatus);

// Remove a booking by its identifier
router.delete("/:id", authenticate, deleteBooking);

// Read a single booking by its identifier
router.get("/:id", authenticate, getBookingById);

export default router;
