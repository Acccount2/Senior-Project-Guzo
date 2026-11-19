import express from "express";
import { authenticate } from "../../../middleware/auth.js";
import { 
  getAllBookings, 
  updateBookingStatus, 
  deleteBooking, 
  getBookingById
} from "../../../controllers/admin_side/bookings/bookingController.js";

const router = express.Router();

// Admin: Get all bookings
router.get("/", authenticate, getAllBookings);

// Admin: Update booking status
router.put("/:id/status", authenticate, updateBookingStatus);

// Admin: Delete a booking
router.delete("/:id", authenticate, deleteBooking);

// Admin: Get booking by ID
router.get("/:id", authenticate, getBookingById);

export default router;
