// Cultural heritage service for the user side.
// Lists published cultural heritage items with optional filters and returns a
// single published item by id.
import CulturalHeritage from '../../../models/heritage/CulturalHeritage.js';
import AppError from '../../../utils/AppError.js';

// List cultural heritage items with optional filters for category, region,
// featured flag, search text and pagination.
export const getCulturalHeritageList = async (queryParams = {}) => {
  const { category, region, featured, page = 1, limit = 10, search, all } = queryParams;

  const query = {};
  if (all !== 'true') {
    query.isPublished = true;
  }
  if (category) query.category = category;
  if (region) query.region = region;
  if (featured) query.featured = featured === 'true';
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { subtitle: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  const culturalHeritage = await CulturalHeritage.find(query)
    .sort({ priority: -1, createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .select('-detailedDescription -itinerary -practicalInfo');

  const total = await CulturalHeritage.countDocuments(query);

  return {
    culturalHeritage,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total
  };
};

// Return a single published cultural heritage item by id.
export const getPublishedCulturalHeritageById = async (id) => {
  const culturalHeritage = await CulturalHeritage.findOne({
    _id: id,
    isPublished: true,
  });

  if (!culturalHeritage) {
    throw new AppError('Cultural heritage item not found', 404);
  }

  return culturalHeritage;
};
