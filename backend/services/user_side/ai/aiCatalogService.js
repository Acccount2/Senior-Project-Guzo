// Builds a compact snapshot of the live catalog for the AI assistant prompt.
// The catalog changes often (prices, departures, availability), so the context is
// rebuilt from the database on each request instead of being cached. This keeps the
// assistant's answers grounded in real site data rather than generic knowledge.

import Package from '../../../models/catalog/Package.js';
import Destination from '../../../models/catalog/Destination.js';
import Tour from '../../../models/catalog/Tour.js';
import TourDeparture from '../../../models/catalog/TourDeparture.js';

// Upper bounds so the injected context stays small and predictable.
const MAX_PACKAGES = 30;
const MAX_DESTINATIONS = 25;
const MAX_TOURS = 30;
const MAX_DEPARTURES_PER_PACKAGE = 3;
const MAX_HIGHLIGHTS_PER_PACKAGE = 3;

// Currency label used across the site.
const CURRENCY = 'ETB';

// Format a date as an ISO calendar day (YYYY-MM-DD).
const formatDate = (date) => new Date(date).toISOString().slice(0, 10);

// Build a compact, human-readable snapshot of the live catalog.
// Returns an empty string when the catalog has no data to share.
export const buildCatalogContext = async () => {
  // Load the active destinations and packages in parallel.
  const [destinations, packages] = await Promise.all([
    Destination.find({ isActive: true })
      .select('name region shortDescription')
      .sort({ isFeatured: -1, name: 1 })
      .limit(MAX_DESTINATIONS)
      .lean(),
    Package.find({ isActive: true })
      .select('name price duration difficulty highlights tour')
      .populate({
        path: 'tour',
        select: 'title destination',
        populate: { path: 'destination', select: 'name' },
      })
      .sort({ isFeatured: -1, isPopular: -1, name: 1 })
      .limit(MAX_PACKAGES)
      .lean(),
  ]);

  // Load the upcoming open departures for the loaded packages in one query.
  const packageIds = packages.map((p) => p._id);
  const departures = packageIds.length
    ? await TourDeparture.find({
        package: { $in: packageIds },
        date: { $gte: new Date() },
        status: 'available',
      })
        .select('package date slots_available')
        .sort({ date: 1 })
        .lean()
    : [];

  // Group the upcoming departures by package, keeping only the earliest few.
  const departuresByPackage = new Map();
  for (const departure of departures) {
    const key = String(departure.package);
    const list = departuresByPackage.get(key) || [];
    if (list.length < MAX_DEPARTURES_PER_PACKAGE) {
      list.push(`${formatDate(departure.date)} (${departure.slots_available} seats)`);
      departuresByPackage.set(key, list);
    }
  }

  const lines = [];

  if (destinations.length) {
    lines.push('DESTINATIONS:');
    for (const destination of destinations) {
      const region = destination.region ? ` (${destination.region})` : '';
      const summary = destination.shortDescription ? ` — ${destination.shortDescription}` : '';
      lines.push(`- ${destination.name}${region}${summary}`);
    }
    lines.push('');
  }

  if (packages.length) {
    lines.push('PACKAGES / TOURS:');
    for (const pkg of packages) {
      const tourTitle = pkg.tour?.title || 'Unknown tour';
      const destination = pkg.tour?.destination?.name ? ` in ${pkg.tour.destination.name}` : '';
      const highlights = Array.isArray(pkg.highlights) && pkg.highlights.length
        ? ` | Highlights: ${pkg.highlights.slice(0, MAX_HIGHLIGHTS_PER_PACKAGE).join(', ')}`
        : '';
      const nextDepartures = departuresByPackage.get(String(pkg._id));
      const departuresText = nextDepartures && nextDepartures.length
        ? ` | Next departures: ${nextDepartures.join(', ')}`
        : ' | No upcoming departures';
      lines.push(
        `- ${pkg.name} | Tour: ${tourTitle}${destination} | Price: ${pkg.price} ${CURRENCY} | Duration: ${pkg.duration} | Difficulty: ${pkg.difficulty}${highlights}${departuresText}`
      );
    }
  }

  return lines.join('\n').trim();
};

// Load the live catalog as structured documents used to build interest based
// recommendations. Each item keeps its real _id so the AI can only pick from
// items that actually exist, and the caller can re-attach full details.
export const buildRecommendationCatalog = async () => {
  const [destinations, tours, packages] = await Promise.all([
    Destination.find({ isActive: true })
      .select('name region shortDescription tags features highlights images')
      .sort({ isFeatured: -1, ratingAvg: -1, name: 1 })
      .limit(MAX_DESTINATIONS)
      .lean(),
    Tour.find({ isActive: true })
      .select('title description images destination category rating isFeatured')
      .populate({ path: 'destination', select: 'name region' })
      .sort({ isFeatured: -1, rating: -1, title: 1 })
      .limit(MAX_TOURS)
      .lean(),
    Package.find({ isActive: true })
      .select('name price duration difficulty highlights tour images isFeatured isPopular')
      .populate({
        path: 'tour',
        select: 'title images destination',
        populate: { path: 'destination', select: 'name' },
      })
      .sort({ isFeatured: -1, isPopular: -1, name: 1 })
      .limit(MAX_PACKAGES)
      .lean(),
  ]);

  return { destinations, tours, packages };
};
