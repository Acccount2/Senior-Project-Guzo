// Chapa payment service for the user side.
// Verifies Chapa transactions and initializes new Chapa checkouts while keeping
// the related bookings and departure seat counts in sync.
import axios from 'axios';
import crypto from 'crypto';
import Booking from '../../../models/bookings/Booking.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';
import sendEmail from '../../../utils/emailService.js';
import { generateBookingReceiptPDF } from '../../../utils/pdfReceipt.js';
import AppError from '../../../utils/AppError.js';
import { reserveDepartureSeats, releaseDepartureSeats } from '../../shared/bookings/seatService.js';

const chapaSecretKey = process.env.CHAPA_SECRET_KEY;

// Service fee applied on top of the booking subtotal in the receipt email.
const SERVICE_FEE_RATE = 0.20;

// Accent color used in the confirmation email header.
const BRAND_COLOR = '#10b981';

// Build the confirmation email subject and html for a paid booking.
const buildConfirmationEmail = (booking) => {
  const paidAt = new Date(booking.paidAt || Date.now()).toLocaleString();
  const tourTitle = booking?.departure?.tour?.title || '';
  const depDate = booking?.departure?.date
    ? new Date(booking.departure.date).toLocaleString()
    : '';
  const subtotal = Number(booking.totalAmount) || 0;
  const serviceFee = +(subtotal * SERVICE_FEE_RATE).toFixed(2);
  const grandTotal = +(subtotal + serviceFee).toFixed(2);

  const subject = `Booking Confirmed — ${booking.tx_ref}`;
  const html = `
            <div style="font-family: Inter, Arial, sans-serif; background:#f9fafb; padding:24px;">
              <div style="max-width:640px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 10px 20px rgba(2,6,23,0.05)">
                <div style="background:linear-gradient(90deg, ${BRAND_COLOR}, #0d9488); padding:20px 24px; color:#fff;">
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

  return { subject, html };
};

// Send the booking confirmation email with the pdf receipt attached.
// Any email failure must never change the verify response, so errors are
// swallowed here.
const sendConfirmationEmail = async (tx_ref) => {
  try {
    const booking = await Booking.findOne({ tx_ref })
      .populate({ path: 'departure', populate: 'tour' });

    if (!booking?.email) return;

    const { subject, html } = buildConfirmationEmail(booking);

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
  } catch {
    // Ignore email failures; the booking state is already updated.
  }
};

// Verify a Chapa transaction and update the related booking accordingly.
export const verifyChapaTransaction = async (tx_ref) => {
  if (!chapaSecretKey) throw new AppError('Chapa not configured', 500);

  if (!tx_ref || typeof tx_ref !== 'string') {
    throw new AppError('Missing tx_ref', 400);
  }

  const resp = await axios.get(
    `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(tx_ref)}`,
    { headers: { Authorization: `Bearer ${chapaSecretKey}` } }
  );

  const status = resp?.data?.data?.status;

  const booking = await Booking.findOne({ tx_ref });
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (status === 'success') {
    // Move a pending booking to paid exactly once and send the receipt.
    if (booking.status !== 'paid') {
      booking.status = 'paid';
      booking.paidAt = new Date();
      await booking.save();
      await sendConfirmationEmail(tx_ref);
    }
  } else if (booking.status === 'pending') {
    // A failed payment gives the seats it was holding back to the departure.
    booking.status = 'failed';
    await booking.save();
    await releaseDepartureSeats(booking.departure, booking.travelers);
  }

  return resp.data;
};

// Initialize a Chapa checkout and create a pending booking for it.
export const initializeChapaPayment = async (payload, { user, baseServerUrl } = {}) => {
  if (!chapaSecretKey) throw new AppError('Chapa not configured', 500);

  const { departureId, ticketType, travelers, totalAmountCents, name, email, phone, returnUrl } = payload || {};

  // Prefer the signed in user details and fall back to guest details from the body.
  const userId = user ? user.id : null;
  const userEmail = user ? user.email : email;
  const userName = user ? `${user.firstName} ${user.lastName}` : name;
  const userPhone = user ? (user.phone || phone) : phone;

  if (!userEmail || !userName) {
    throw new AppError('Name and email are required.', 400);
  }

  if (!totalAmountCents || totalAmountCents <= 0) {
    throw new AppError('Invalid amount.', 500);
  }

  const departure = await TourDeparture.findById(departureId)
    .populate('tour')
    .populate('package');

  if (!departure) {
    throw new AppError('Tour departure not found.', 500);
  }

  const tx_ref = `CHP-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const unitPrice = Number(departure?.package?.price);
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
    throw new AppError('Invalid tour price.', 500);
  }
  const computedTotalAmountCents = Math.round(unitPrice * Number(travelers) * 100);
  const amount = (computedTotalAmountCents / 100).toFixed(2);

  // Reserve the seats with a single atomic update so concurrent checkouts cannot oversell.
  const reserved = await reserveDepartureSeats(departureId, travelers);
  if (!reserved) {
    throw new AppError('Not enough slots available for this departure.', 409);
  }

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
    status: 'pending',
  });
  await booking.save();

  const chapaPayload = {
    amount,
    currency: 'ETB',
    email: userEmail || 'customer@demo.com',
    first_name: (userName?.split(' ')?.[0]) || 'Guest',
    last_name: (userName?.split(' ')?.slice(1).join(' ') || 'User').trim(),
    phone_number: userPhone || undefined,
    tx_ref,
    callback_url: `${baseServerUrl}/api/payments/chapa/verify?tx_ref=${encodeURIComponent(tx_ref)}`,
    return_url: returnUrl || undefined,
  };

  try {
    const resp = await axios.post('https://api.chapa.co/v1/transaction/initialize', chapaPayload, {
      headers: {
        Authorization: `Bearer ${chapaSecretKey}`,
        'Content-Type': 'application/json',
      },
    });

    const checkoutUrl = resp?.data?.data?.checkout_url;
    if (!checkoutUrl) {
      throw new AppError('Failed to get Chapa checkout URL.', 500);
    }

    return { url: checkoutUrl, bookingId: booking._id, tx_ref: booking.tx_ref };
  } catch (error) {
    // The checkout never started, so release the seats and fail the booking.
    booking.status = 'failed';
    await booking.save();
    await releaseDepartureSeats(departureId, travelers);
    throw error;
  }
};
