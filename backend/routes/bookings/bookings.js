import express from "express";
import { authenticate } from "../../middleware/auth.js";
import { 
  createBooking, 
  getUserBookings, 
  getBookingByTxRef, 
  getBookingReceipt, 
  requestBookingRefund, 
  getAllBookings, 
  updateBookingStatus, 
  deleteBooking, 
  getBookingById
} from "../../controllers/bookings/bookingController.js";
import { getDepartureById } from "../../controllers/catalog/tourDepartureController.js";

const router = express.Router();

// Public route for creating a booking (requires authentication for user ID)
router.post("/", authenticate, createBooking);

// Public route for fetching a single TourDeparture by ID
router.get("/departures/:id", getDepartureById); // New route

// Public route for fetching a booking by tx_ref (used by payment status/receipt page)
router.get("/public/by-tx", getBookingByTxRef);

// Get current user's bookings
router.get("/mine", authenticate, getUserBookings);

// Get a single booking by tx_ref for current user
router.get("/by-tx", authenticate, getBookingByTxRef);

// Get receipt URL for a booking (paid only)
router.get("/:id/receipt", authenticate, getBookingReceipt);

// Request refund (within 3 days)
router.post("/:id/refund", authenticate, requestBookingRefund);

// Admin: Get all bookings
router.get("/", authenticate, getAllBookings);

// Admin: Update booking status
router.put("/:id/status", authenticate, updateBookingStatus);

// Admin: Delete a booking
router.delete("/:id", authenticate, deleteBooking);

// Admin: Get booking by ID
router.get("/:id", authenticate, getBookingById);

export default router;
