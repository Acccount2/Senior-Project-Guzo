// Booking controller for the user side of the application.
// It exposes handlers for reading the bookings of the logged in user, building
// and streaming a PDF receipt for a paid booking, looking up a booking by its
// transaction reference, creating a booking and requesting a refund. Every
// handler delegates the real work to the booking service and turns thrown
// AppError instances into HTTP responses.

import * as bookingService from '../../../services/user_side/bookings/bookingService.js';
import AppError from '../../../utils/AppError.js';
import PDFDocument from "pdfkit";

// Return the list of bookings that belong to the currently authenticated user.
export const getUserBookings = async (req, res) => {
  try {
    // Identity of the logged in user is provided by the auth middleware.
    const userId = req.user.id;
    const userEmail = req.user.email;

    const bookings = await bookingService.getUserBookings(userId, userEmail);

    return res.json({ success: true, data: bookings });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to fetch bookings" });
  }
};

// Build and stream a PDF receipt for a paid booking owned by the current user.
export const getBookingReceipt = async (req, res) => {
  try {
    const booking = await bookingService.getBookingReceipt(req.params.id, req.user.id);

    // Prepare the response headers so the browser downloads a PDF file.
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="receipt-${booking._id}.pdf"`);

    // Create the document and pipe it straight into the response stream.
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    doc.pipe(res);

    // Header of the receipt.
    doc.fontSize(20).text('Guzo - Payment Receipt', { align: 'center' });
    doc.moveDown();

    // Payment and transaction details.
    doc.fontSize(12).text(`Receipt #: ${booking._id}`);
    doc.text(`Transaction Ref: ${booking.tx_ref}`);
    doc.text(`Status: ${booking.status}`);
    doc.text(`Paid At: ${booking.paidAt ? new Date(booking.paidAt).toLocaleString() : 'N/A'}`);
    doc.moveDown();

    // Customer contact details.
    doc.text(`Name: ${booking.name || '-'}`);
    doc.text(`Email: ${booking.email || '-'}`);
    doc.text(`Phone: ${booking.phone || '-'}`);
    doc.moveDown();

    // Trip details picked from the nested departure, package and tour objects.
    doc.text(`Destination: ${booking.departure.package.tour.destination.name}`);
    doc.text(`Tour: ${booking.departure.package.tour.title}`);
    doc.text(`Package: ${booking.departure.package.name}`);
    doc.text(`Date: ${new Date(booking.departure.date).toLocaleDateString()}`);
    doc.text(`Duration: ${booking.departure.package.duration || 'N/A'}`);
    doc.text(`Travelers: ${booking.travelers}`);
    doc.text(`Ticket Type: ${booking.ticketType}`);
    doc.text(`Total Amount: ${Number(booking.totalAmount).toFixed(2)} ETB`);

    // Close the document. The response is streamed so nothing is returned here.
    doc.end();
    return;
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Failed to get receipt" });
  }
};

// Look up a single booking using its transaction reference.
// Authentication is optional, so the user id is only forwarded when a user is
// present on the request.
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

// Create a new booking for the currently authenticated user.
export const createBooking = async (req, res) => {
  try {
    const userId = req.user.id;
    const newBooking = await bookingService.createBooking(req.body, userId);

    res.status(201).json({ success: true, data: newBooking });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// Request a refund for a booking that is still inside the allowed three day window.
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
