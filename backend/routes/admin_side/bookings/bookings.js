// Route module for admin booking management.
// Mounted at /api/bookings and every handler requires an admin token.

import express from "express";
import { authenticate, restrictTo } from "../../../middleware/auth.js";
import {
  getAllBookings,
  updateBookingStatus,
  decideBookingRefund,
  deleteBooking,
  getBookingById
} from "../../../controllers/admin_side/bookings/bookingController.js";

const router = express.Router();

// Every route in this file requires an authenticated admin.
router.use(authenticate, restrictTo('admin'));

// Booking routes for reading and mutating records
router.get("/", getAllBookings);

// Change the status of an existing booking
router.put("/:id/status", updateBookingStatus);

// Approve or reject a pending refund request on a booking
router.patch("/:id/refund", decideBookingRefund);

// Remove a booking by its identifier
router.delete("/:id", deleteBooking);

// Read a single booking by its identifier
router.get("/:id", getBookingById);

export default router;
