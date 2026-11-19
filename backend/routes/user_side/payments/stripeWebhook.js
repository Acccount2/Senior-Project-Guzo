import express from "express";
import Stripe from "stripe";
import Booking from "../../../models/bookings/Booking.js";
import sendEmail from "../../../utils/emailService.js";
import { generateBookingReceiptPDF } from "../../../utils/pdfReceipt.js";

const router = express.Router();

// Stripe sends raw body for signature verification
router.use(express.raw({ type: 'application/json' }));

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

router.post('/', async (req, res) => {
  try {
    if (!stripe || !endpointSecret) {
      return res.status(500).send('Stripe not configured');
    }

    const sig = req.headers['stripe-signature'];
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const txRef = session?.client_reference_id || session?.id;
      if (txRef) {
        const result = await Booking.updateOne(
          { tx_ref: txRef, status: { $in: ['pending', 'failed'] } },
          { $set: { status: 'paid', paidAt: new Date() } }
        );
        if (result?.modifiedCount > 0) {
          try {
            const booking = await Booking.findOne({ tx_ref: txRef }).populate({ path: 'departure', populate: 'tour' });
            if (booking?.email) {
              const subject = `Booking Confirmed — ${booking.tx_ref}`;
              const brandColor = "#10b981"; // emerald-500
              const paidAt = new Date(booking.paidAt || Date.now()).toLocaleString();
              const tourTitle = booking?.departure?.tour?.title || '';
              const html = `
                <div style="font-family: Inter, Arial, sans-serif; background:#f9fafb; padding:24px;">
                  <div style="max-width:640px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 10px 20px rgba(2,6,23,0.05)">
                    <div style="background:linear-gradient(90deg, ${brandColor}, #0d9488); padding:20px 24px; color:#fff;">
                      <h1 style="margin:0; font-size:20px; font-weight:700;">Explore Ethiopia</h1>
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
                        <p style="margin:0 0 6px;"><strong>Amount:</strong> ${booking.totalAmount} ETB</p>
                        ${booking.departure ? `<p style=\"margin:0 0 6px;\"><strong>Departure:</strong> ${booking.departure._id}${tourTitle ? ` — ${tourTitle}` : ''}</p>` : ''}
                      </div>
                      <p style="margin:16px 0 0; color:#374151; font-size:14px;">We've attached a PDF receipt for your records.</p>
                      <p style="margin:12px 0 0; color:#374151; font-size:14px;">We look forward to hosting you,<br/>— Explore Ethiopia</p>
                    </div>
                  </div>
                </div>`;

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
            console.error('Failed to send booking confirmation email (stripe):', emailErr?.message || emailErr);
          }
        }
      }
    }

    return res.json({ received: true });
  } catch (e) {
    return res.status(500).send('Webhook handler failed');
  }
});

export default router;
