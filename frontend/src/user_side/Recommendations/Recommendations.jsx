// Recommendations screen. It lets a traveller describe what they are interested
// in (free text plus quick themes) and asks the AI backend for matching
// destinations, tours and packages from the live catalog. Results are grouped
// into three sections and every card links to its real detail page.

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  Search,
  MapPin,
  Star,
  Clock,
  Compass,
  Package as PackageIcon,
  ArrowRight,
  Loader
} from "lucide-react";
import { aiApi, assetBase } from "../../shared/api/api";
import { useAuth } from "../../shared/context/AuthContext";

// Quick themes the traveller can toggle on top of the free text input.
const THEME_OPTIONS = [
  "Adventure",
  "Cultural",
  "Wildlife",
  "History",
  "Relaxation",
  "Spiritual",
  "Nature",
  "Photography",
  "Trekking",
  "Food"
];

// Maps a saved profile travel style onto one of the quick themes so returning
// members start with something relevant already selected.
const PROFILE_STYLE_TO_THEME = {
  adventure: "Adventure",
  cultural: "Cultural",
  relaxation: "Relaxation",
  wildlife: "Wildlife",
  historical: "History",
  spiritual: "Spiritual"
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80";

const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;

// Resolves the first available image for a catalog item into a full URL.
const resolveImage = (item) => {
  const image = item?.images?.find((img) => img.isPrimary) || item?.images?.[0];
  const url = image?.url;
  if (!url) return FALLBACK_IMAGE;
  return url.startsWith("http") ? url : `${API_BASE}${url}`;
};

// Formats a numeric price as Ethiopian currency.
const formatPrice = (price) => {
  if (!price) return "Contact for price";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "ETB",
    minimumFractionDigits: 0
  }).format(price);
};

// Generic result card shared by the three recommendation sections.
const RecommendationCard = ({ image, badge, subtitle, title, meta, reason, onOpen }) => (
  <div className="group bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-neutral-100 flex flex-col">
    <div className="relative h-44 overflow-hidden">
      <img
        src={image}
        alt={title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
      {badge && (
        <div className="absolute top-3 left-3 bg-primary-600/90 backdrop-blur-sm text-white px-2 py-1 rounded-md text-xs font-medium flex items-center">
          {badge}
        </div>
      )}
    </div>

    <div className="p-5 flex flex-col flex-1">
      {subtitle && (
        <p className="text-xs text-info-600 font-semibold uppercase tracking-wide mb-1">
          {subtitle}
        </p>
      )}
      <h3 className="text-lg font-bold text-neutral-900 mb-2">{title}</h3>

      {meta && <div className="flex items-center space-x-3 mb-3">{meta}</div>}

      {reason && (
        <p className="text-sm text-neutral-600 italic leading-relaxed line-clamp-3">
          {reason}
        </p>
      )}

      <button
        onClick={onOpen}
        className="mt-auto pt-4 flex items-center space-x-1 text-success-600 hover:text-success-900 font-semibold text-sm group/btn"
      >
        <span>View details</span>
        <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
      </button>
    </div>
  </div>
);

// Section wrapper with a heading and icon shown above each results grid.
const Section = ({ icon: Icon, title, count, children }) => (
  <section className="mb-12">
    <div className="flex items-center space-x-3 mb-6">
      <span className="bg-primary-50 text-primary-600 p-2 rounded-xl">
        <Icon className="w-5 h-5" />
      </span>
      <h2 className="text-2xl font-bold text-neutral-900">{title}</h2>
      {count > 0 && (
        <span className="text-sm text-neutral-500">({count})</span>
      )}
    </div>
    {children}
  </section>
);

const Recommendations = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [interests, setInterests] = useState("");
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState(null);
  const [source, setSource] = useState(null);
  const [error, setError] = useState("");

  // Seed the themes from the member's saved travel style.
  useEffect(() => {
    const mapped = PROFILE_STYLE_TO_THEME[user?.preferences?.travelStyle];
    if (mapped) {
      setTags([mapped]);
    }
  }, [user]);

  // Toggles a quick theme on or off.
  const toggleTag = (tag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Sends the interests to the AI backend and stores the grouped results.
  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!interests.trim() && tags.length === 0) {
      setError("Tell us what you are interested in to get recommendations.");
      return;
    }

    setError("");
    setLoading(true);
    setHasSearched(true);

    try {
      const res = await aiApi.getRecommendations(interests.trim(), tags);
      const data = res.data || { destinations: [], tours: [], packages: [] };
      setResults(data);
      setSource(data.source || null);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to get recommendations. Please try again.");
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const totalResults = results
    ? (results.destinations?.length || 0) +
      (results.tours?.length || 0) +
      (results.packages?.length || 0)
    : 0;

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero */}
      <div className="relative h-96 bg-gradient-to-br from-success-900 via-success-700 to-success-300">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=2070&q=80')" }}
        />
        <div className="relative z-10 flex items-center justify-center h-full text-center px-4">
          <div className="max-w-4xl">
            <div className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-sm text-white px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI-powered picks</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Recommended For You
            </h2>
            <p className="text-xl text-neutral-200">
              Tell us what you enjoy and our AI assistant will match you with the right
              destinations, tours and packages.
            </p>
          </div>
        </div>
      </div>

      {/* Interest form */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl p-6 mb-8">
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            What are you interested in?
          </label>
          <div className="relative mb-5">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. mountain trekking, ancient churches, wildlife safaris..."
              className="w-full pl-12 pr-4 py-4 border-0 bg-neutral-50 rounded-xl text-lg focus:ring-2 focus:ring-success-500 focus:bg-white transition-all duration-300"
            />
          </div>

          <p className="block text-sm font-medium text-neutral-700 mb-3">
            Or pick a few themes
          </p>
          <div className="flex flex-wrap gap-2 mb-6">
            {THEME_OPTIONS.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                    active
                      ? "bg-success-600 text-white border-success-600"
                      : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {error && (
            <p className="text-sm text-danger-600 mb-4">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-success-600 to-primary-500 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Finding matches...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Get Recommendations</span>
              </>
            )}
          </button>
        </form>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-neutral-100 overflow-hidden">
                <div className="bg-neutral-300 h-44"></div>
                <div className="p-5">
                  <div className="h-4 bg-neutral-300 rounded mb-3"></div>
                  <div className="h-4 bg-neutral-300 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Before the first search */}
        {!loading && !hasSearched && (
          <div className="text-center py-16">
            <div className="text-neutral-300 mb-4">
              <Sparkles className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-neutral-600 mb-2">
              Your recommendations will appear here
            </h3>
            <p className="text-neutral-500">
              Describe your interests above and let our AI assistant find the perfect match.
            </p>
          </div>
        )}

        {/* After a search with no matches */}
        {!loading && hasSearched && results && totalResults === 0 && (
          <div className="text-center py-16">
            <div className="text-neutral-400 mb-4">
              <Search className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-neutral-600 mb-2">
              No recommendations found
            </h3>
            <p className="text-neutral-500">
              Try describing your interests differently or selecting other themes.
            </p>
          </div>
        )}

        {/* Results */}
        {!loading && hasSearched && results && totalResults > 0 && (
          <div>
            <div className="flex items-center space-x-2 mb-8 text-sm text-neutral-500">
              <Sparkles className="w-4 h-4 text-primary-500" />
              <span>
                {source === "fallback"
                  ? `${totalResults} popular picks matched to your interests`
                  : `${totalResults} AI picks matched to your interests`}
              </span>
            </div>

            {results.destinations?.length > 0 && (
              <Section icon={MapPin} title="Destinations" count={results.destinations.length}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {results.destinations.map((destination) => (
                    <RecommendationCard
                      key={destination._id}
                      image={resolveImage(destination)}
                      badge={
                        <>
                          <MapPin className="w-3 h-3 mr-1" />
                          {destination.region || "Destination"}
                        </>
                      }
                      title={destination.name}
                      meta={
                        destination.ratingAvg > 0 && (
                          <span className="flex items-center text-sm text-neutral-600">
                            <Star className="w-4 h-4 mr-1 fill-warning-400 text-warning-400" />
                            {Number(destination.ratingAvg).toFixed(1)}
                          </span>
                        )
                      }
                      reason={destination.reason}
                      onOpen={() => navigate(`/destinations/${destination._id}`)}
                    />
                  ))}
                </div>
              </Section>
            )}

            {results.tours?.length > 0 && (
              <Section icon={Compass} title="Tours" count={results.tours.length}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {results.tours.map((tour) => (
                    <RecommendationCard
                      key={tour._id}
                      image={resolveImage(tour)}
                      subtitle={tour.destination?.name}
                      title={tour.title}
                      meta={
                        tour.rating > 0 && (
                          <span className="flex items-center text-sm text-neutral-600">
                            <Star className="w-4 h-4 mr-1 fill-warning-400 text-warning-400" />
                            {Number(tour.rating).toFixed(1)}
                          </span>
                        )
                      }
                      reason={tour.reason}
                      onOpen={() => navigate(`/destinations/tours/${tour._id}`)}
                    />
                  ))}
                </div>
              </Section>
            )}

            {results.packages?.length > 0 && (
              <Section icon={PackageIcon} title="Packages" count={results.packages.length}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {results.packages.map((pkg) => (
                    <RecommendationCard
                      key={pkg._id}
                      image={resolveImage(pkg.tour)}
                      subtitle={pkg.tour?.destination?.name || pkg.tour?.title}
                      title={pkg.name}
                      meta={
                        <div className="flex items-center space-x-3 text-xs text-neutral-500">
                          {pkg.duration && (
                            <span className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {pkg.duration}
                            </span>
                          )}
                          <span className="font-semibold text-neutral-800">
                            {formatPrice(pkg.price)}
                          </span>
                        </div>
                      }
                      reason={pkg.reason}
                      onOpen={() =>
                        navigate(`/destinations/tours/${pkg.tour?._id}?packageId=${pkg._id}`)
                      }
                    />
                  ))}
                </div>
              </Section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Recommendations;
