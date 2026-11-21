// Stripe payment service for the user side.
// Looks up a Stripe checkout session and creates new checkout sessions.
import Stripe from 'stripe';
import AppError from '../../../utils/AppError.js';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

// Look up a Stripe checkout session and its receipt link.
export const getCheckoutSession = async (session_id) => {
  if (!stripe) throw new AppError('Stripe not configured', 500);

  if (!session_id || typeof session_id !== 'string') {
    throw new AppError('Missing session_id', 400);
  }

  const session = await stripe.checkout.sessions.retrieve(session_id, {
    expand: ['payment_intent', 'customer']
  });
  let receiptUrl = undefined;

  const latestChargeId =
    session?.payment_intent && typeof session.payment_intent === 'object'
      ? session.payment_intent.latest_charge
      : undefined;

  if (latestChargeId && typeof latestChargeId === 'string') {
    const charge = await stripe.charges.retrieve(latestChargeId);
    receiptUrl = charge?.receipt_url;
  }

  return { session, receiptUrl };
};

// Create a Stripe checkout session for a booking.
export const createCheckoutSession = async (payload, origin) => {
  if (!stripe) throw new AppError('Stripe not configured', 500);

  const { destination, ticketType, travelers, date, currency = 'usd', totalAmountCents } = payload || {};

  if (!totalAmountCents || totalAmountCents <= 0) {
    throw new AppError('Invalid amount.', 400);
  }

  const resolvedOrigin = origin || 'http://localhost:5175';
  const successUrl = `${resolvedOrigin}/success.html`;
  const cancelUrl = `${resolvedOrigin}/?canceled=1`;

  const descriptionParts = [];
  if (destination) descriptionParts.push(`Destination: ${destination}`);
  if (ticketType) descriptionParts.push(`Ticket: ${ticketType}`);
  if (travelers) descriptionParts.push(`Travelers: ${travelers}`);
  if (date) descriptionParts.push(`Date: ${date}`);

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency,
          unit_amount: totalAmountCents,
          product_data: {
            name: 'Heritage Tour Booking',
            description: descriptionParts.join(' | ') || undefined,
          },
        },
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  return { url: session.url };
};
