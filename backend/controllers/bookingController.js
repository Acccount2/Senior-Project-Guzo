import Booking from "../models/Booking.js";
import TourDeparture from "../models/Destinations/TourDeparture.js";
import mongoose from "mongoose";
import PDFDocument from "pdfkit";

// Create a new booking
export const createBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { departureId, travelers, ticketType, totalAmount, tx_ref, name, phone, email } = req.body;
    const userId = req.user.id; // Assuming user is authenticated

    if (!departureId || !travelers || !ticketType || !totalAmount || !tx_ref) {
      throw new Error("Missing required booking fields.");
    }

    const departure = await TourDeparture.findById(departureId).session(session);

    if (!departure) {
      throw new Error("Tour departure not found.");
    }

    if (departure.status !== 'available' || departure.slots_available < travelers) {
      throw new Error("Not enough slots available for this departure.");
    }

    console.log('Before update:', departure.slots_available);
    // Decrement available slots
    departure.slots_available -= travelers;
    console.log('After update:', departure.slots_available);
    if (departure.slots_available === 0) {
      departure.status = 'fully_booked';
    }
    await departure.save({ session });

    const newBooking = new Booking({
      user: userId,
      departure: departureId,
      travelers,
      ticketType,
      totalAmount,
      tx_ref,
      name,
      phone,
      email,
      status: "pending", // Initial status
    });

    await newBooking.save({ session });

    await session.commitTransaction();
    res.status(201).json({ success: true, data: newBooking });
  } catch (error) {
    await session.abortTransaction();
    console.error("Error creating booking:", error);
    res.status(400).json({ success: false, message: error.message });
  } finally {
    session.endSession();
  }
};

// Get a single TourDeparture by ID, populated with package and tour details
export const getDepartureById = async (req, res) => {
  try {
    const { id } = req.params;
    const departure = await TourDeparture.findById(id)
      .populate({
        path: 'package',
        populate: {
          path: 'tour',
          select: 'title images destination description category rating reviewCount provider' // Use title and description
        }
      })
      .populate('tour', 'title images destination description category rating reviewCount provider'); // Populate top-level tour as well

    if (!departure) {
      return res.status(404).json({ success: false, message: "Tour departure not found." });
    }
    res.json({ success: true, data: departure });
  } catch (error) {
    console.error("Error fetching tour departure by ID:", error);
    res.status(500).json({ success: false, message: "Error fetching tour departure." });
  }
};

// Get current user's bookings
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email; // Assuming user email is available in req.user

    const query = {
      $or: [
        { user: userId },
        { user: null, email: userEmail } // Match guest bookings by email
      ]
    };

    const bookings = await Booking.find(query)
      .populate({
        path: 'departure',
        populate: {
          path: 'package',
          populate: [
            { 
              path: 'tour', 
              select: 'title images destination provider', // Use title
              populate: {
                path: 'destination',
                select: 'name' // Populate the destination name
              }
            },
          ]
        }
      })
      .sort({ createdAt: -1 });

    console.log("Bookings fetched for user:", bookings); // Debug log
    bookings.forEach(b => console.log("Booking departure:", b.departure)); // Debug log

    return res.json({ success: true, data: bookings });
  } catch (err) {
    console.error("Failed to fetch user bookings", err);
    return res.status(500).json({ success: false, message: "Failed to fetch bookings" });
  }
};

// Get a single booking by tx_ref for current user (or any if not authenticated)
export const getBookingByTxRef = async (req, res) => {
  try {
    const { tx_ref } = req.query;
    if (!tx_ref) return res.status(400).json({ success: false, message: "tx_ref is required" });

    const booking = await Booking.findOne({ tx_ref })
      .populate({
        path: 'departure',
        populate: {
          path: 'package',
          populate: [
            { path: 'tour', select: 'title images destination provider' }, // Use title
          ]
        }
      });

    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    // If user is authenticated, ensure they own the booking or it's a guest booking
    if (req.user && booking.user && booking.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Unauthorized access to booking." });
    }

    return res.json({ success: true, data: booking });
  } catch (err) {
    console.error("Failed to fetch booking by tx_ref", err);
    return res.status(500).json({ success: false, message: "Failed to fetch booking" });
  }
};

// Get receipt URL for a booking (paid only)
export const getBookingReceipt = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id })
      .populate({
        path: 'departure',
        populate: {
          path: 'package',
          populate: [
            { path: 'tour', select: 'title images destination provider' }, // Use title
          ]
        }
      });
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    if (booking.status !== 'paid') return res.status(400).json({ success: false, message: 'Receipt available only for paid bookings' });

    // Generate a simple PDF receipt
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="receipt-${booking._id}.pdf"`);

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    doc.pipe(res);

    doc.fontSize(20).text('ExploreEthiopia - Payment Receipt', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Receipt #: ${booking._id}`);
    doc.text(`Transaction Ref: ${booking.tx_ref}`);
    doc.text(`Status: ${booking.status}`);
    doc.text(`Paid At: ${booking.paidAt ? new Date(booking.paidAt).toLocaleString() : 'N/A'}`);
    doc.moveDown();
    doc.text(`Name: ${booking.name || '-'}`);
    doc.text(`Email: ${booking.email || '-'}`);
    doc.text(`Phone: ${booking.phone || '-'}`);
    doc.moveDown();
    doc.text(`Destination: ${booking.departure.package.tour.destination.name}`); // Access destination name
    doc.text(`Tour: ${booking.departure.package.tour.title}`);
    doc.text(`Package: ${booking.departure.package.name}`);
    doc.text(`Date: ${new Date(booking.departure.date).toLocaleDateString()}`);
    doc.text(`Duration: ${booking.departure.package.duration || 'N/A'}`);
    doc.text(`Travelers: ${booking.travelers}`);
    doc.text(`Ticket Type: ${booking.ticketType}`);
    doc.text(`Total Amount: ${Number(booking.totalAmount).toFixed(2)} ETB`);

    doc.end();
    return; // response is streaming
  } catch (err) {
    console.error("Failed to get receipt", err);
    return res.status(500).json({ success: false, message: "Failed to get receipt" });
  }
};

// Request refund (within 3 days)
export const requestBookingRefund = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    if (booking.status !== 'paid') return res.status(400).json({ success: false, message: 'Only paid bookings can be refunded' });
    const paidTimestamp = booking.paidAt ? new Date(booking.paidAt).getTime() : new Date(booking.createdAt).getTime();

    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const withinWindow = (Date.now() - paidTimestamp) <= threeDaysMs;
    if (!withinWindow) return res.status(403).json({ success: false, message: 'Refund window expired' });

    // Mark as refunded (deducts from revenue since analytics only sums 'paid')
    booking.status = 'refunded';
    booking.refundRequestedAt = new Date();
    await booking.save();

    return res.json({ success: true, message: 'Refund processed.' });
  } catch (err) {
    console.error("Failed to request refund", err);
    return res.status(500).json({ success: false, message: 'Failed to request refund' });
  }
};

// Admin: Get all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate({
        path: 'departure',
        populate: {
          path: 'package',
          populate: [
            { 
              path: 'tour', 
              select: 'title images destination provider', // Use title
              populate: {
                path: 'destination',
                select: 'name' // Populate the destination name
              }
            },
          ]
        }
      })
      .sort({ createdAt: -1 });
    return res.json({ success: true, data: bookings });
  } catch (err) {
    console.error("Failed to fetch all bookings", err);
    return res.status(500).json({ success: false, message: "Failed to fetch all bookings" });
  }
};

// Admin: Update booking status
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "paid", "failed", "refund_requested", "refunded"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    booking.status = status;
    if (status === "paid" && !booking.paidAt) {
      booking.paidAt = new Date();
    }
    await booking.save();

    return res.json({ success: true, data: booking });
  } catch (err) {
    console.error("Failed to update booking status", err);
    return res.status(500).json({ success: false, message: "Failed to update booking status" });
  }
};

// Admin: Delete a booking
export const deleteBooking = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const booking = await Booking.findById(req.params.id).session(session);
    if (!booking) {
      throw new Error("Booking not found.");
    }

    // Increment slots back if booking was confirmed
    if (booking.status === 'paid' || booking.status === 'pending') {
      const departure = await TourDeparture.findById(booking.departure).session(session);
      if (departure) {
        departure.slots_available += booking.travelers;
        if (departure.status === 'fully_booked' && departure.slots_available > 0) {
          departure.status = 'available';
        }
        await departure.save({ session });
      }
    }

    await Booking.findByIdAndDelete(req.params.id, { session });

    await session.commitTransaction();
    return res.json({ success: true, message: "Booking deleted successfully" });
  } catch (err) {
    await session.abortTransaction();
    console.error("Failed to delete booking", err);
    return res.status(500).json({ success: false, message: "Failed to delete booking" });
  } finally {
    session.endSession();
  }
};

// Admin: Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: 'departure',
        populate: {
          path: 'package',
          populate: [
            { path: 'tour', select: 'title images destination provider' },
          ]
        }
      });
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    return res.json({ success: true, data: booking });
  } catch (err) {
    console.error("Failed to fetch booking by ID", err);
    return res.status(500).json({ success: false, message: "Failed to fetch booking" });
  }
};
