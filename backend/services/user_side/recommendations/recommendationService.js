// Recommendation service for the user side.
// Builds a lightweight interest profile for a traveller from three signals: their
// saved preferences, their saved itineraries, and their bookings. The live catalog
// is then scored against that profile to produce ranked recommendations.
// Both the AI chat assistant and the "Recommended for you" panel use this module so
// they rank and shape results the same way.

import User from '../../../models/users/UserModel.js';
import Itinerary from '../../../models/trip/Itinerary.js';
import Booking from '../../../models/bookings/Booking.js';
import Package from '../../../models/catalog/Package.js';
import Destination from '../../../models/catalog/Destination.js';
import Tour from '../../../models/catalog/Tour.js';
// Register the models referenced by the nested population below.
import '../../../models/catalog/TourDeparture.js';
import '../../../models/catalog/Category.js';

// Default number of recommendations returned to a caller.
export const DEFAULT_RECOMMENDATION_LIMIT = 4;

// Candidate pools are kept bounded so scoring stays cheap as the catalog grows.
const CANDIDATE_PACKAGE_LIMIT = 60;
const CANDIDATE_TOUR_LIMIT = 40;
const CANDIDATE_DESTINATION_LIMIT = 60;

// Currency label used across the site.
const CURRENCY = 'ETB';

// Short words that carry no signal when matching free-text interests.
const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'your', 'are', 'can', 'want', 'would', 'like',
  'about', 'from', 'have', 'this', 'that', 'into', 'some', 'any', 'our', 'its', 'was',
  'will', 'get', 'got', 'how', 'what', 'where', 'when', 'who', 'why', 'there', 'here',
  'them', 'they', 'she', 'him', 'her', 'his', 'not', 'but', 'all', 'please', 'give',
  'show', 'tell', 'need', 'looking', 'trip', 'travel', 'going', 'been', 'also',
]);

// Words that hint at each travel style. They expand the interest keywords and are
// matched directly against catalog text.
const TRAVEL_STYLE_KEYWORDS = {
  adventure: ['adventure', 'hike', 'hiking', 'trek', 'trekking', 'mountain', 'climb', 'climbing', 'camp', 'camping', 'rafting', 'expedition', 'trail'],
  cultural: ['culture', 'cultural', 'festival', 'tradition', 'traditional', 'market', 'craft', 'music', 'dance', 'ceremony'],
  relaxation: ['relax', 'relaxation', 'spa', 'wellness', 'beach', 'lake', 'resort', 'peaceful', 'retreat', 'leisure'],
  wildlife: ['wildlife', 'safari', 'animal', 'animals', 'bird', 'birds', 'birdwatching', 'nature', 'photography', 'species'],
  historical: ['history', 'historical', 'ancient', 'ruins', 'castle', 'church', 'monastery', 'archaeology', 'heritage', 'museum', 'rock', 'obelisk'],
  spiritual: ['spiritual', 'pilgrimage', 'religious', 'church', 'monastery', 'meditation', 'ceremony', 'faith'],
};

// Effort levels that naturally suit each travel style.
const TRAVEL_STYLE_DIFFICULTY = {
  adventure: ['Challenging', 'Expert', 'Moderate'],
  relaxation: ['Easy'],
  wildlife: ['Easy', 'Moderate'],
  cultural: ['Easy', 'Moderate'],
  historical: ['Easy', 'Moderate'],
  spiritual: ['Easy', 'Moderate'],
};

// Human readable labels for the budget bands.
const BUDGET_LABELS = {
  budget: 'Budget-friendly',
  'mid-range': 'Mid-range',
  luxury: 'Luxury',
};

// Capitalise the first letter of a word for display labels.
const capitalize = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : value);

// Split free text into meaningful lowercase keywords.
const tokenize = (text) =>
  String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word));

// Count how many of the given words appear in the haystack, up to a capped score.
const keywordScore = (haystack, words, weight, cap) => {
  let score = 0;
  for (const word of words) {
    if (haystack.includes(word)) {
      score += weight;
      if (score >= cap) return cap;
    }
  }
  return score;
};

// Reward catalog text that matches any of the traveller's preferred styles.
const travelStyleScore = (haystack, travelStyles) => {
  let score = 0;
  for (const style of travelStyles) {
    const words = TRAVEL_STYLE_KEYWORDS[style] || [];
    for (const word of words) {
      if (haystack.includes(word)) {
        score += 1;
        break;
      }
    }
  }
  return Math.min(score, 3);
};

// Derive price terciles from the active catalog so budget bands adapt to real prices.
const buildTerciles = (prices) => {
  const sorted = [...prices].sort((a, b) => a - b);
  if (!sorted.length) return null;
  return {
    low: sorted[Math.floor(sorted.length * 0.33)],
    high: sorted[Math.floor(sorted.length * 0.66)],
  };
};

// Map a price to the budget band it falls into.
const bandForPrice = (price, terciles) => {
  if (!terciles) return 'mid-range';
  if (price <= terciles.low) return 'budget';
  if (price >= terciles.high) return 'luxury';
  return 'mid-range';
};

// Collect the ids and keywords that describe what the traveller is drawn to.
const collectSignals = (user, itineraries, bookings, extraText) => {
  const destinationIds = new Set();
  const tourIds = new Set();
  const categoryIds = new Set();
  const interestWords = new Set();

  const preferences = user?.preferences || {};
  for (const id of preferences.favoriteDestinations || []) destinationIds.add(String(id));
  for (const id of preferences.favoriteTours || []) tourIds.add(String(id));

  for (const itinerary of itineraries) {
    for (const id of itinerary.destinations || []) destinationIds.add(String(id));
    for (const id of itinerary.tours || []) tourIds.add(String(id));
    for (const word of itinerary.interests || []) {
      for (const token of tokenize(word)) interestWords.add(token);
    }
  }

  for (const booking of bookings) {
    const tour = booking?.departure?.package?.tour;
    if (!tour) continue;
    if (tour.destination) destinationIds.add(String(tour.destination));
    if (tour.category) categoryIds.add(String(tour.category));
    if (tour._id) tourIds.add(String(tour._id));
  }

  for (const token of tokenize(extraText)) interestWords.add(token);

  return { destinationIds, tourIds, categoryIds, interestWords };
};

// Build the interest profile used to score the catalog for one traveller.
export const buildInterestProfile = async (userId, extraText = '') => {
  const [user, itineraries, bookings] = await Promise.all([
    User.findById(userId).select('preferences').lean(),
    Itinerary.find({ user: userId }).select('destinations tours interests').lean(),
    Booking.find({ user: userId })
      .select('departure')
      .populate({
        path: 'departure',
        select: 'package',
        populate: {
          path: 'package',
          select: 'tour',
          populate: { path: 'tour', select: 'destination category' },
        },
      })
      .lean(),
  ]);

  const preferences = user?.preferences || {};
  const travelStyles = preferences.travelStyle ? [preferences.travelStyle] : [];
  const budget = preferences.budget || null;

  const { destinationIds, tourIds, categoryIds, interestWords } =
    collectSignals(user, itineraries, bookings, extraText);

  // Style keywords widen the free-text interest set.
  for (const style of travelStyles) {
    for (const word of TRAVEL_STYLE_KEYWORDS[style] || []) interestWords.add(word);
  }

  return { travelStyles, budget, destinationIds, tourIds, categoryIds, interestWords };
};

// Score a package against the traveller's interest profile.
const scorePackage = (pkg, profile, terciles) => {
  const tour = pkg.tour || {};
  const destination = tour.destination || {};

  const haystack = [
    pkg.name,
    pkg.description,
    tour.title,
    tour.description,
    destination.name,
    destination.region,
    ...(pkg.highlights || []),
    ...(pkg.inclusions || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let score = 0;
  if (profile.destinationIds.has(String(destination._id))) score += 5;
  if (profile.tourIds.has(String(tour._id))) score += 4;
  if (tour.category && profile.categoryIds.has(String(tour.category))) score += 4;
  score += keywordScore(haystack, profile.interestWords, 2, 6);
  score += travelStyleScore(haystack, profile.travelStyles);
  if (profile.budget && bandForPrice(pkg.price, terciles) === profile.budget) score += 2;
  for (const style of profile.travelStyles) {
    if ((TRAVEL_STYLE_DIFFICULTY[style] || []).includes(pkg.difficulty)) {
      score += 1;
      break;
    }
  }
  if (pkg.isFeatured) score += 1;
  if (pkg.isPopular) score += 1;
  score += (tour.rating || 0) * 0.5;
  return score;
};

// Score a tour against the traveller's interest profile.
const scoreTour = (tour, profile) => {
  const destination = tour.destination || {};
  const haystack = [tour.title, tour.description, destination.name, destination.region]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let score = 0;
  if (profile.tourIds.has(String(tour._id))) score += 5;
  if (tour.destination && profile.destinationIds.has(String(tour.destination._id))) score += 4;
  if (tour.category && profile.categoryIds.has(String(tour.category))) score += 4;
  score += keywordScore(haystack, profile.interestWords, 2, 6);
  score += travelStyleScore(haystack, profile.travelStyles);
  if (tour.isFeatured) score += 1;
  score += (tour.rating || 0) * 0.5;
  return score;
};

// Score a destination against the traveller's interest profile.
const scoreDestination = (destination, profile) => {
  const haystack = [
    destination.name,
    destination.region,
    destination.shortDescription,
    ...(destination.tags || []),
    ...(destination.features || []),
    ...(destination.highlights || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let score = 0;
  if (profile.destinationIds.has(String(destination._id))) score += 6;
  score += keywordScore(haystack, profile.interestWords, 2, 6);
  score += travelStyleScore(haystack, profile.travelStyles);
  if (destination.isFeatured) score += 1;
  score += (destination.ratingAvg || 0) * 0.5;
  return score;
};

// Shape a package into a card the frontend can render directly.
const toPackageCard = (pkg) => {
  const tour = pkg.tour || {};
  const destination = tour.destination || {};
  const subtitle = [destination.name, pkg.duration, pkg.difficulty].filter(Boolean).join(' · ');

  return {
    type: 'package',
    id: String(pkg._id),
    title: pkg.name,
    subtitle,
    price: pkg.price ?? null,
    currency: CURRENCY,
    image: tour.images?.[0]?.url || null,
    url: `/destinations/tours/${tour._id}?packageId=${pkg._id}`,
  };
};

// Shape a tour into a card the frontend can render directly.
const toTourCard = (tour) => ({
  type: 'tour',
  id: String(tour._id),
  title: tour.title,
  subtitle: tour.destination?.name || '',
  price: null,
  currency: CURRENCY,
  image: tour.images?.[0]?.url || null,
  url: `/destinations/tours/${tour._id}`,
});

// Shape a destination into a card the frontend can render directly.
const toDestinationCard = (destination) => ({
  type: 'destination',
  id: String(destination._id),
  title: destination.name,
  subtitle: destination.region || '',
  price: null,
  currency: CURRENCY,
  image: destination.images?.[0]?.url || null,
  url: `/destinations/${destination._id}`,
});

// True when the message reads like the traveller is asking for ideas or suggestions.
const RECOMMENDATION_INTENT = [
  'recommend', 'suggest', 'idea', 'option', 'something', 'anything',
  'looking for', 'interested in', 'what should', 'where should', 'where can', 'what can',
  'best', 'top', 'popular', 'must see', 'must-see', 'worth',
  'tour', 'package', 'trip', 'visit', 'see', 'explore', 'plan', 'itinerary',
  'adventure', 'culture', 'cultural', 'wildlife', 'hike', 'hiking', 'trek',
];

// Detect whether a chat message is asking for recommendations.
export const wantsRecommendations = (message = '') => {
  const text = String(message).toLowerCase();
  return RECOMMENDATION_INTENT.some((keyword) => text.includes(keyword));
};

// Rank the live catalog against the traveller's interests and return shappable cards.
// The result always mixes packages, tours and destinations so every surface shows variety.
export const recommendForUser = async (userId, { extraText = '', limit = DEFAULT_RECOMMENDATION_LIMIT } = {}) => {
  const profile = await buildInterestProfile(userId, extraText);

  const [packages, tours, destinations] = await Promise.all([
    Package.find({ isActive: true })
      .select('name description price duration difficulty highlights inclusions isFeatured isPopular tour')
      .populate({
        path: 'tour',
        select: 'title description destination category rating images',
        populate: { path: 'destination', select: 'name region' },
      })
      .sort({ isFeatured: -1, isPopular: -1, createdAt: -1 })
      .limit(CANDIDATE_PACKAGE_LIMIT)
      .lean(),
    Tour.find({ isActive: true })
      .select('title description destination category rating images isFeatured')
      .populate({ path: 'destination', select: 'name region' })
      .sort({ isFeatured: -1, rating: -1 })
      .limit(CANDIDATE_TOUR_LIMIT)
      .lean(),
    Destination.find({ isActive: true })
      .select('name region shortDescription tags features highlights ratingAvg images isFeatured')
      .sort({ isFeatured: -1, ratingAvg: -1 })
      .limit(CANDIDATE_DESTINATION_LIMIT)
      .lean(),
  ]);

  // Price bands are derived from the real catalog so "budget" stays meaningful.
  const terciles = buildTerciles(packages.map((p) => p.price).filter((p) => typeof p === 'number'));

  const rank = (items, scorer) =>
    items
      .map((item) => ({ item, score: scorer(item) }))
      .sort((a, b) => b.score - a.score);

  const rankedByType = {
    package: rank(packages, (p) => scorePackage(p, profile, terciles)),
    tour: rank(tours, (t) => scoreTour(t, profile)),
    destination: rank(destinations, (d) => scoreDestination(d, profile)),
  };

  // Pick the best of each type first, then fill the rest by overall score so the
  // result always shows variety and still rewards the strongest matches.
  const picked = [];
  const seen = new Set();
  const take = (type, entry) => {
    const key = `${type}:${entry.item._id}`;
    if (seen.has(key)) return;
    seen.add(key);
    picked.push({ type, entry });
  };

  for (const type of ['package', 'tour', 'destination']) {
    const next = rankedByType[type][0];
    if (next) take(type, next);
  }

  const overall = [
    ...rankedByType.package.map((entry) => ({ type: 'package', entry })),
    ...rankedByType.tour.map((entry) => ({ type: 'tour', entry })),
    ...rankedByType.destination.map((entry) => ({ type: 'destination', entry })),
  ].sort((a, b) => b.entry.score - a.entry.score);

  for (const { type, entry } of overall) {
    if (picked.length >= limit) break;
    take(type, entry);
  }

  const toCard = {
    package: toPackageCard,
    tour: toTourCard,
    destination: toDestinationCard,
  };

  const recommendations = picked
    .slice(0, limit)
    .map(({ type, entry }) => toCard[type](entry.item));

  const basedOn = profile.travelStyles.map(capitalize);
  if (profile.budget && BUDGET_LABELS[profile.budget]) basedOn.push(BUDGET_LABELS[profile.budget]);

  return { recommendations, basedOn };
};
