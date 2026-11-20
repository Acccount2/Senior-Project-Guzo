// User facing booking routes.
// They create bookings, look up bookings, hand out receipts and accept refund requests.

import express from "express";
import { authenticate } from "../../../middleware/auth.js";
import {
  createBooking,
  getUserBookings,
  getBookingByTxRef,
  getBookingReceipt,
  requestBookingRefund
} from "../../../controllers/user_side/bookings/bookingController.js";
import { getDepartureById } from "../../../controllers/user_side/catalog/tourDepartureController.js";

const router = express.Router();

// Create a new booking for the signed in user.
router.post("/", authenticate, createBooking);

// Look up a single tour departure by id. This endpoint is public.
router.get("/departures/:id", getDepartureById);

// Look up a booking by its payment reference for the public status page.
router.get("/public/by-tx", getBookingByTxRef);

// List the bookings that belong to the signed in user.
router.get("/mine", authenticate, getUserBookings);

// Look up one booking by its payment reference for the signed in user.
router.get("/by-tx", authenticate, getBookingByTxRef);

// Get the receipt link for a paid booking.
router.get("/:id/receipt", authenticate, getBookingReceipt);

// Request a refund for a booking inside the allowed window.
router.post("/:id/refund", authenticate, requestBookingRefund);

export default router;
