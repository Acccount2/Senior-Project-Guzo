// Chapa payment routes for the user side.
// They expose a health check, a transaction verification endpoint and an
// endpoint that initializes a Chapa checkout and stores a pending booking.

import express from "express";
import axios from "axios";
import { body } from 'express-validator';
import validate from '../../../utils/validate.js';
import dotenv from "dotenv";
import Booking from "../../../models/bookings/Booking.js";
import sendEmail from "../../../utils/emailService.js";
import { generateBookingReceiptPDF } from "../../../utils/pdfReceipt.js";
import TourDeparture from "../../../models/catalog/TourDeparture.js";
import crypto from "crypto";
import { optionalAuthenticate } from "../../../middleware/auth.js";

dotenv.config();
const router = express.Router();

const chapaSecretKey = process.env.CHAPA_SECRET_KEY;

// Simple health check so clients can confirm the provider is reachable.
router.get("/health", (_req, res) => {
  res.json({ ok: true, provider: "chapa" });
});

// Verify a Chapa transaction and update the related booking accordingly.
router.get("/verify", async (req, res) => {
  try {
    if (!chapaSecretKey) return res.status(500).json({ error: "Chapa not configured" });

    const tx_ref = req.query.tx_ref;
    if (!tx_ref || typeof tx_ref !== "string") {
      return res.status(400).json({ error: "Missing tx_ref" });
    }

    const resp = await axios.get(
      `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(tx_ref)}`,
      { headers: { Authorization: `Bearer ${chapaSecretKey}` } }
    );

    const status = resp?.data?.data?.status;
    // Only move a pending booking so repeated checks stay idempotent.
    const update = status === "success" ? { status: "paid", paidAt: new Date() } : { status: "failed" };
    const result = await Booking.updateOne(
      { tx_ref, status: { $in: ["pending", status === "success" ? "failed" : "paid" ] } },
      { $set: update }
    );

    // Send the confirmation email only when the booking just became paid.
    if (status === "success" && result?.modifiedCount > 0) {
      try {
        const booking = await Booking.findOne({ tx_ref }).populate({ path: 'departure', populate: 'tour' });
        if (booking?.email) {
          const subject = `Booking Confirmed — ${booking.tx_ref}`;
          const brandColor = "#10b981"; // Accent color used in the email header
          const paidAt = new Date(booking.paidAt || Date.now()).toLocaleString();
          const tourTitle = booking?.departure?.tour?.title || '';
          const depDate = booking?.departure?.date
            ? new Date(booking.departure.date).toLocaleString()
            : '';
          const feeRate = 0.20;
          const subtotal = Number(booking.totalAmount) || 0;
          const serviceFee = +(subtotal * feeRate).toFixed(2);
          const grandTotal = +(subtotal + serviceFee).toFixed(2);
          const html = `
            <div style="font-family: Inter, Arial, sans-serif; background:#f9fafb; padding:24px;">
              <div style="max-width:640px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 10px 20px rgba(2,6,23,0.05)">
                <div style="background:linear-gradient(90deg, ${brandColor}, #0d9488); padding:20px 24px; color:#fff;">
                  <h1 style="margin:0; font-size:20px; font-weight:700;">Guzo</h1>
                  <p style="margin:4px 0 0; font-size:14px; opacity:.95;">Booking Confirmation</p>
                </div>
                <div style="padding:24px; color:#111827;">
                  <p style="margin:0 0 12px;">Hi ${booking.name || 'Guest'},</p>
                  <p style="margin:0 0 16px;">Thanks for your booking! Your payment has been received and your reservation is confirmed.</p>
                  <div style="border:1px solid #e5e7eb; border-radius:10px; padding:16px;">
                    <p style="margin:0 0 6px;"><strong>Reference:</strong> ${booking.tx_ref}</p>
                    <p style="margin:0 0 6px;"><strong>Paid At:</strong> ${paidAt}</p>
                    <p style="margin:0 0 6px;"><strong>Travelers:</strong> ${booking.travelers}</p>
                    <p style="margin:0 0 6px;"><strong>Ticket:</strong> ${booking.ticketType}</p>
                    <p style="margin:0 0 6px;"><strong>Amount (incl. 20% service fee):</strong> ${grandTotal.toFixed(2)} ETB</p>
                    ${booking.departure ? `<p style=\"margin:0 0 6px;\"><strong>Departure:</strong> ${depDate || '—'}${tourTitle ? ` — ${tourTitle}` : ''}</p>` : ''}
                  </div>
                  <p style="margin:16px 0 0; color:#374151; font-size:14px;">We've attached a PDF receipt for your records.</p>
                  <p style="margin:12px 0 0; color:#374151; font-size:14px;">We look forward to hosting you,<br/>— Guzo</p>
                </div>
              </div>
            </div>`;

          // Build the PDF receipt and attach it to the email.
          const pdfBuffer = await generateBookingReceiptPDF(booking);
          await sendEmail({
            to: booking.email,
            subject,
            html,
            attachments: [
              {
                filename: `Receipt-${booking.tx_ref}.pdf`,
                content: pdfBuffer,
                contentType: 'application/pdf'
              }
            ]
          });
        }
      } catch (emailErr) {
        console.error('Failed to send booking confirmation email:', emailErr?.message || emailErr);
        // Any email failure must not change the verify response.
      }
    }

    return res.json(resp.data);
  } catch (e) {
    console.error("Chapa verify error", e?.response?.data || e?.message || e);
    return res.status(500).json({ error: "Failed to verify transaction" });
  }
});

// Initialize a Chapa checkout and create a pending booking for it.
router.post(
  "/initialize",
  optionalAuthenticate,
  [
    body('departureId').isMongoId(), // Must be a valid Mongo id
    body('ticketType').isIn(['Adult','Student','Child']),
    body('travelers').isInt({ min: 1 }),
    body('totalAmountCents').isInt({ min: 1 }),
  ],
  validate,
  async (req, res) => {
    try {
      if (!chapaSecretKey) throw new Error("Chapa not configured");

      const { departureId, ticketType, travelers, totalAmountCents, name, email, phone } = req.body || {};

      // Prefer the signed in user details and fall back to guest details from the body.
      const userId = req.user ? req.user.id : null;
      const userEmail = req.user ? req.user.email : email;
      const userName = req.user ? `${req.user.firstName} ${req.user.lastName}` : name;
      const userPhone = req.user ? (req.user.phone || phone) : phone;

      if (!userEmail || !userName) {
        return res.status(400).json({ error: "Name and email are required." });
      }

      if (!totalAmountCents || totalAmountCents <= 0) {
        throw new Error("Invalid amount.");
      }

      const departure = await TourDeparture.findById(departureId)
        .populate('tour')
        .populate('package');

      if (!departure) {
        throw new Error("Tour departure not found.");
      }

      if (departure.status !== 'available' || departure.slots_available < travelers) {
        throw new Error("Not enough slots available for this departure.");
      }

      const tx_ref = `CHP-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      const unitPrice = Number(departure?.package?.price);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new Error("Invalid tour price.");
      }
      const computedTotalAmountCents = Math.round(unitPrice * Number(travelers) * 100);
      const amount = (computedTotalAmountCents / 100).toFixed(2);

      // Reserve the requested number of seats on the departure.
      departure.slots_available -= travelers;
      if (departure.slots_available === 0) {
        departure.status = 'fully_booked';
      }
      await departure.save();

      const booking = new Booking({
        user: userId || null,
        name: userName || undefined,
        email: userEmail || undefined,
        phone: userPhone || undefined,
        departure: departureId,
        travelers,
        ticketType,
        totalAmount: amount,
        tx_ref,
        status: "pending",
      });
      await booking.save();

      const baseServerUrl = `${req.protocol}://${req.get('host')}`;
      const payload = {
        amount,
        currency: "ETB",
        email: userEmail || "customer@demo.com",
        first_name: (userName?.split(" ")?.[0]) || "Guest",
        last_name: (userName?.split(" ")?.slice(1).join(" ") || "User").trim(),
        phone_number: userPhone || undefined,
        tx_ref,
        callback_url: `${baseServerUrl}/api/payments/chapa/verify?tx_ref=${encodeURIComponent(tx_ref)}`,
        return_url: req.body.returnUrl || undefined,
      };

      const resp = await axios.post("https://api.chapa.co/v1/transaction/initialize", payload, {
        headers: {
          Authorization: `Bearer ${chapaSecretKey}`,
          "Content-Type": "application/json",
        },
      });

      const checkoutUrl = resp?.data?.data?.checkout_url;
      if (!checkoutUrl) {
        throw new Error("Failed to get Chapa checkout URL.");
      }

      res.json({ url: checkoutUrl, bookingId: booking._id, tx_ref: booking.tx_ref });

    } catch (err) {
      console.error("Error initializing Chapa payment", err?.response?.data || err?.message || err);
      res.status(500).json({ error: err.message || "Failed to initialize Chapa payment." });
    }
  }
);

export default router;
