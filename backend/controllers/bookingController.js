import * as bookingService from '../services/bookingService.js';
import AppError from '../utils/AppError.js';
import PDFDocument from "pdfkit";

// Admin: Get all bookings
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getAllBookings();
    return res.json({ success: true, data: bookings });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch all bookings" });
  }
};

// Get current user's bookings
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email; // Assuming user email is available in req.user

    const bookings = await bookingService.getUserBookings(userId, userEmail);

    return res.json({ success: true, data: bookings });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch bookings" });
  }
};

// Get receipt URL for a booking (paid only)
export const getBookingReceipt = async (req, res) => {
  try {
    const booking = await bookingService.getBookingReceipt(req.params.id, req.user.id);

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
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to get receipt" });
  }
};

// Get a single booking by tx_ref for current user (or any if not authenticated)
export const getBookingByTxRef = async (req, res) => {
  try {
    const { tx_ref } = req.query;

    const booking = await bookingService.getBookingByTxRef(tx_ref, req.user && req.user.id);

    return res.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch booking" });
  }
};

// Admin: Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await bookingService.getBookingById(req.params.id);
    return res.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch booking" });
  }
};

// Get a single TourDeparture by ID, populated with package and tour details
export const getDepartureById = async (req, res) => {
  try {
    const data = await bookingService.getDepartureById(req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Error fetching tour departure." });
  }
};

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const userId = req.user.id; // Assuming user is authenticated
    const newBooking = await bookingService.createBooking(req.body, userId);

    res.status(201).json({ success: true, data: newBooking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// Request refund (within 3 days)
export const requestBookingRefund = async (req, res) => {
  try {
    await bookingService.requestBookingRefund(req.params.id, req.user.id);

    return res.json({ success: true, message: 'Refund processed.' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: 'Failed to request refund' });
  }
};

// Admin: Update booking status
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const booking = await bookingService.updateBookingStatus(req.params.id, status);

    return res.json({ success: true, data: booking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to update booking status" });
  }
};

// Admin: Delete a booking
export const deleteBooking = async (req, res) => {
  try {
    await bookingService.deleteBooking(req.params.id);

    return res.json({ success: true, message: "Booking deleted successfully" });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to delete booking" });
  }
};
