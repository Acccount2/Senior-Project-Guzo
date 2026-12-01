// Shared seat inventory helpers for tour departures.
// Reservations and releases are expressed as single atomic MongoDB updates so
// concurrent checkouts can never oversell the remaining seats.
import TourDeparture from '../../../models/catalog/TourDeparture.js';

// Atomically reserve seats on a departure.
// Returns the updated departure, or null when there are no longer enough seats,
// which lets concurrent checkouts fail safely instead of overselling.
export const reserveDepartureSeats = async (departureId, travelers) => {
  const departure = await TourDeparture.findOneAndUpdate(
    { _id: departureId, status: 'available', slots_available: { $gte: travelers } },
    { $inc: { slots_available: -travelers } },
    { new: true }
  );

  if (!departure) return null;

  // Close the departure once the last seat has been taken.
  if (departure.slots_available === 0) {
    departure.status = 'fully_booked';
    await departure.save();
  }

  return departure;
};

// Return previously reserved seats to a departure and reopen it when needed.
// Callers guard on the booking status so a booking never releases seats twice.
export const releaseDepartureSeats = async (departureId, travelers) => {
  if (!departureId || !travelers) return;

  const departure = await TourDeparture.findByIdAndUpdate(
    departureId,
    { $inc: { slots_available: travelers } },
    { new: true }
  );

  if (!departure) return;

  // Reopen a departure that still has seats after the release.
  if (departure.status === 'fully_booked' && departure.slots_available > 0) {
    departure.status = 'available';
    await departure.save();
  }
};
