// Shared refund workflow for bookings.
// Both the admin and the provider sides use this module so the approval and
// rejection rules live in a single place.

import AppError from '../../../utils/AppError.js';

// Actions understood by the refund workflow.
export const REFUND_ACTIONS = {
  APPROVE: 'approve',
  REJECT: 'reject'
};

// Applies an approve or reject decision to a booking that is awaiting a refund.
// Approving moves the booking to refunded while rejecting returns it to paid.
// Throws an AppError when the action is unknown or the booking is not awaiting a decision.
export const applyRefundDecision = (booking, action) => {
  if (booking.status !== 'refund_requested') {
    throw new AppError('This booking has no pending refund request.', 400);
  }

  if (action === REFUND_ACTIONS.APPROVE) {
    booking.status = 'refunded';
  } else if (action === REFUND_ACTIONS.REJECT) {
    booking.status = 'paid';
  } else {
    throw new AppError('Invalid refund action.', 400);
  }

  return booking;
};
