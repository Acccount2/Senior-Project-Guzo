// Tour provider service for the admin side.
// Provides read, write, verification and account provisioning helpers for tour
// providers together with their linked login accounts.
import mongoose from 'mongoose';
import TourProvider from '../../../models/catalog/TourProvider.js';
import User from '../../../models/users/UserModel.js';
import AppError from '../../../utils/AppError.js';

// Fields a client is allowed to write through the update endpoint.
const UPDATABLE_FIELDS = [
  'companyName',
  'businessRegistrationNumber',
  'contactPerson',
  'businessAddress',
  'website',
  'yearsInBusiness',
  'specialties',
  'certifications',
  'description',
  'logo',
  'isVerified',
  'isActive',
  'rating',
  'reviewCount'
];

// Sort expressions keyed by the sort value supplied through the query string.
const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  rating: { rating: -1 },
  name: { companyName: 1 },
  name_desc: { companyName: -1 }
};

// List active providers with the optional search, status and sort filters.
export const getProviders = async ({ search, country, specialty, isVerified, status, sort } = {}) => {
  const filter = { isActive: true };

  // Status filter. The value all keeps both verified and pending providers.
  if (status === 'verified') filter.isVerified = true;
  else if (status === 'pending') filter.isVerified = false;
  else if (isVerified !== undefined) filter.isVerified = isVerified === 'true';

  if (search) filter.companyName = { $regex: search, $options: 'i' };
  if (country) filter['businessAddress.country'] = { $regex: country, $options: 'i' };
  if (specialty) filter.specialties = { $in: [new RegExp(specialty, 'i')] };

  return TourProvider.find(filter)
    .select('-businessRegistrationNumber')
    .sort(SORT_MAP[sort] || { createdAt: -1 });
};

// Read a single provider by its identifier.
export const getProviderById = async (id) => {
  const provider = await TourProvider.findById(id)
    .select('-businessRegistrationNumber');

  if (!provider) {
    throw new AppError('Tour provider not found', 404);
  }

  return provider;
};

// Create a provider together with the login account that owns it.
export const createProvider = async (body) => {
  const { password, ...providerData } = body;

  const { firstName, lastName, email, phone } = providerData?.contactPerson || {};

  if (!firstName || !lastName || !email) {
    throw new AppError('Contact person first name, last name, and email are required', 400);
  }

  // Reject a registration number that already exists.
  const existingProvider = await TourProvider.findOne({
    businessRegistrationNumber: providerData.businessRegistrationNumber,
  });

  if (existingProvider) {
    throw new AppError('A provider with this registration number already exists', 400);
  }

  // Resolve the login account that will own this provider profile.
  let user = await User.findOne({ email: email.toLowerCase() });
  let createdUser = null;

  if (user) {
    // Never silently promote an existing account that is not a provider.
    if (user.role !== 'provider') {
      throw new AppError('This email already belongs to a non-provider account', 400);
    }

    const alreadyLinked = await TourProvider.findOne({ user: user._id });
    if (alreadyLinked) {
      throw new AppError('This account is already linked to a tour provider', 400);
    }
  } else {
    user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      role: 'provider',
      isActive: true,
      emailVerified: true,
    });
    createdUser = user;
  }

  try {
    const provider = new TourProvider({
      ...providerData,
      user: user._id,
    });

    await provider.save();

    return provider;
  } catch (error) {
    // Roll back the freshly created login if the provider could not be saved.
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    throw error;
  }
};

// Update a provider, allowed for its owner or an admin.
export const updateProvider = async (id, body, user) => {
  const provider = await TourProvider.findById(id);

  if (!provider) {
    throw new AppError('Tour provider not found', 404);
  }

  // Reject the request unless the caller owns the provider or is an admin.
  if (provider.user && provider.user.toString() !== user.id && user.role !== 'admin') {
    throw new AppError('Access denied', 403);
  }

  UPDATABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) {
      provider[field] = body[field];
    }
  });

  await provider.save();

  // Return the fresh provider record without the registration number.
  return TourProvider.findById(provider._id)
    .select('-businessRegistrationNumber');
};

// Delete a provider together with its linked user account.
export const deleteProvider = async (id) => {
  const provider = await TourProvider.findById(id);

  if (!provider) {
    throw new AppError('Tour provider not found', 404);
  }

  // Also remove the associated user account.
  await User.findByIdAndDelete(provider.user);
  await TourProvider.findByIdAndDelete(id);
};

// Aggregate the provider totals, the verified count and the average rating.
export const getProviderStats = async () => {
  const totalProviders = await TourProvider.countDocuments();
  const verifiedProviders = await TourProvider.countDocuments({ isVerified: true });
  const ratings = await TourProvider.aggregate([
    { $match: { rating: { $exists: true } } },
    { $group: { _id: null, avgRating: { $avg: '$rating' } } }
  ]);

  return {
    totalProviders,
    verifiedProviders,
    avgRating: ratings[0]?.avgRating || 0
  };
};

// Export every provider record without any filter.
export const exportProviders = async () => TourProvider.find();

// Mark a single provider as verified.
export const verifyProvider = async (id) => {
  // Reject identifiers that are not valid Mongo ids.
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid provider ID', 400);
  }

  const provider = await TourProvider.findById(id);

  if (!provider) {
    throw new AppError('Provider not found', 404);
  }

  if (provider.isVerified) {
    throw new AppError('Provider is already verified', 400);
  }

  provider.isVerified = true;
  await provider.save();

  return provider;
};
