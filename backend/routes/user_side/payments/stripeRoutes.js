// Stripe payment routes for the user side.
// They expose a health check, a checkout session lookup and an endpoint that
// creates a Stripe checkout session.

import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";
import { body, query } from 'express-validator';
import validate from '../../../utils/validate.js';

dotenv.config();
const router = express.Router();

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

// Simple health check so clients can confirm the provider is reachable.
router.get("/health", (_req, res) => {
  res.json({ ok: true, provider: "stripe" });
});

// Look up a Stripe checkout session and its receipt link.
router.get("/session",
  [ query('session_id').isString().notEmpty() ],
  validate,
  async (req, res) => {
  try {
    if (!stripe) return res.status(500).json({ error: "Stripe not configured" });

    const session_id = req.query.session_id;
    if (!session_id || typeof session_id !== "string") {
      return res.status(400).json({ error: "Missing session_id" });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id, { expand: ["payment_intent", "customer"] });
    let receiptUrl = undefined;

    const latestChargeId =
      session?.payment_intent && typeof session.payment_intent === "object"
        ? session.payment_intent.latest_charge
        : undefined;

    if (latestChargeId && typeof latestChargeId === "string") {
      const charge = await stripe.charges.retrieve(latestChargeId);
      receiptUrl = charge?.receipt_url;
    }

    return res.json({ session, receiptUrl });
  } catch (e) {
    console.error("Stripe session lookup error", e);
    return res.status(500).json({ error: "Failed to fetch session" });
  }
});

// Create a Stripe checkout session for a booking.
router.post("/create-checkout-session",
  [ body('totalAmountCents').isInt({ min: 1 }) ],
  validate,
  async (req, res) => {
  try {
    if (!stripe) return res.status(500).json({ error: "Stripe not configured" });

    const { destination, ticketType, travelers, date, currency = "usd", totalAmountCents } = req.body || {};

    if (!totalAmountCents || totalAmountCents <= 0) {
      return res.status(400).json({ error: "Invalid amount." });
    }

    const origin = req.headers.origin || "http://localhost:5175";
    const successUrl = `${origin}/success.html`;
    const cancelUrl = `${origin}/?canceled=1`;

    const descriptionParts = [];
    if (destination) descriptionParts.push(`Destination: ${destination}`);
    if (ticketType) descriptionParts.push(`Ticket: ${ticketType}`);
    if (travelers) descriptionParts.push(`Travelers: ${travelers}`);
    if (date) descriptionParts.push(`Date: ${date}`);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: totalAmountCents,
            product_data: {
              name: "Heritage Tour Booking",
              description: descriptionParts.join(" | ") || undefined,
            },
          },
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return res.json({ url: session.url });
  } catch (err) {
    console.error("Error creating Stripe checkout session", err);
    return res.status(500).json({ error: "Failed to create checkout session." });
  }
});

export default router;
