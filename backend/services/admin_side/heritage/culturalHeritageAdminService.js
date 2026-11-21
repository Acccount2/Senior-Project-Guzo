// Cultural heritage service for the admin side.
// Handles reads and writes for cultural heritage records, including the
// multipart image handling and json field parsing used by the admin forms.
import CulturalHeritage from '../../../models/heritage/CulturalHeritage.js';
import AppError from '../../../utils/AppError.js';

// Parse a json encoded multipart field and fall back to the given default when
// the value is missing or not valid json.
const parseJsonField = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string') return value;

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

// Map the uploaded files and their caption map to the stored image list.
const buildImages = (files, captions) => {
  if (!files || !files.length) return [];

  return files.map((file) => ({
    url: file.path,
    caption: captions ? captions[file.filename] : ''
  }));
};

// Read a single cultural heritage item by its identifier.
export const getCulturalHeritageById = async (id) => {
  const culturalHeritage = await CulturalHeritage.findById(id);

  if (!culturalHeritage) {
    throw new AppError('Cultural heritage item not found', 404);
  }

  return culturalHeritage;
};

// Create a cultural heritage item from the multipart body and uploaded files.
export const createCulturalHeritage = async (body, files) => {
  const { imageCaptions, ...rest } = body;

  const culturalHeritage = new CulturalHeritage({
    ...rest,
    images: buildImages(files, imageCaptions),
    itinerary: parseJsonField(body.itinerary, []),
    exactDates: parseJsonField(body.exactDates, []),
    tags: parseJsonField(body.tags, []),
    relatedExperiences: parseJsonField(body.relatedExperiences, []),
    practicalInfo: parseJsonField(body.practicalInfo, {})
  });

  await culturalHeritage.save();

  return culturalHeritage;
};

// Update a cultural heritage item by id.
export const updateCulturalHeritage = async (id, updates) => {
  const culturalHeritage = await CulturalHeritage.findByIdAndUpdate(
    id,
    updates,
    { new: true, runValidators: true }
  );

  if (!culturalHeritage) {
    throw new AppError('Cultural heritage item not found', 404);
  }

  return culturalHeritage;
};

// Remove a cultural heritage item by id.
export const deleteCulturalHeritage = async (id) => {
  const culturalHeritage = await CulturalHeritage.findByIdAndDelete(id);

  if (!culturalHeritage) {
    throw new AppError('Cultural heritage item not found', 404);
  }

  return culturalHeritage;
};

// Flip the published flag of a cultural heritage item and return its value.
export const togglePublishCulturalHeritage = async (id) => {
  const culturalHeritage = await CulturalHeritage.findById(id);

  if (!culturalHeritage) {
    throw new AppError('Cultural heritage item not found', 404);
  }

  culturalHeritage.isPublished = !culturalHeritage.isPublished;
  await culturalHeritage.save();

  return culturalHeritage.isPublished;
};

// Flip the featured flag of a cultural heritage item and return its value.
export const toggleFeatureCulturalHeritage = async (id) => {
  const culturalHeritage = await CulturalHeritage.findById(id);

  if (!culturalHeritage) {
    throw new AppError('Cultural heritage item not found', 404);
  }

  culturalHeritage.featured = !culturalHeritage.featured;
  await culturalHeritage.save();

  return culturalHeritage.featured;
};
