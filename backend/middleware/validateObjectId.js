// Central guard for ObjectId-typed route parameters.
// A malformed id such as /api/things/not-an-id would otherwise reach a Mongoose
// query and surface a raw "Cast to ObjectId" error. Registering this as a router
// param callback rejects the request with a clean 400 before any controller runs.

import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

// Express param callback signature: (req, res, next, value, name).
export const validateObjectIdParam = (req, res, next, value, name) => {
  if (value && !mongoose.Types.ObjectId.isValid(value)) {
    return next(new AppError(`Invalid ${name} format`, 400));
  }
  next();
};

// Every route parameter that is expected to hold a Mongo ObjectId.
// Non-id params such as :token or :shareId are intentionally excluded.
export const OBJECT_ID_PARAMS = [
  'id',
  'tourId',
  'packageId',
  'departureId',
  'destinationId',
  'providerId',
  'userId',
  'bookingId',
  'itineraryId',
  'activityId',
];

// Apply the ObjectId guard to every id-typed parameter on a router.
export const guardObjectIdParams = (router) => {
  OBJECT_ID_PARAMS.forEach((name) => router.param(name, validateObjectIdParam));
  return router;
};
