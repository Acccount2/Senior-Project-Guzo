// Tours screen. It fetches tour packages from the API and renders a searchable,
// filterable and paginated grid. Provider options are merged from the API
// response and from the providers discovered inside the loaded tours.
import React, { useEffect, useState, useMemo } from "react";
import { assetBase } from "../../shared/api/api";
import { useNavigate } from "react-router-dom";
import { toursApi, destinationsApi } from "../../shared/api/api";
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Users,
  Star,
  Clock,
  DollarSign,
  ArrowRight,
  X,
  ChevronDown,
  ChevronUp
} from "lucide-react";

// Converts a free form duration value into a comparable number of days
const parseDurationDays = (value) => {
  if (value == null) return Infinity;
  if (typeof value === "number") return value;
  const text = String(value);
  const rangeMatch = text.match(/(\d+)\s*-\s*(\d+)/);
  if (rangeMatch) return Math.min(parseInt(rangeMatch[1], 10), parseInt(rangeMatch[2], 10));
  const dayToken = text.match(/(\d+)\s*(d|day)/i);
  if (dayToken) return parseInt(dayToken[1], 10);
  const firstNumber = text.match(/\d+/);
  return firstNumber ? parseInt(firstNumber[0], 10) : Infinity;
};

const Tours = () => {
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [selectedDestination, setSelectedDestination] = useState("");
  const [tours, setTours] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;

  // Gathers unique providers found inside the loaded tours and their packages
  const providersFromTours = useMemo(() => {
    const map = new Map();
    (tours || []).forEach((tour) => {
      const tProv = tour?.provider || tour?.tourProvider;
      if (tProv) {
        const id = tProv._id || tProv.id || tour.providerId || tour.provider_id;
        const name = tProv.name || tProv.companyName || tour.providerName;
        if (id && name && !map.has(id)) map.set(id, { _id: id, name });
      }
      (tour.packages || []).forEach((pkg) => {
        const pProv = pkg?.provider;
        if (pProv) {
          const id = pProv._id || pProv.id || pkg.providerId || pkg.provider_id;
          const name = pProv.name || pProv.companyName || pkg.providerName;
          if (id && name && !map.has(id)) map.set(id, { _id: id, name });
        }
      });
    });
    return Array.from(map.values());
  }, [tours]);

  // Blends providers returned by the API with the ones derived from tours
  const providerOptions = useMemo(() => {
    const apiList = (providers || []).map((p) => ({
      _id: p?._id || p?.id,
      name: p?.name || p?.companyName || p?.displayName || 'Unnamed Provider'
    })).filter(p => p._id && p.name);
    const map = new Map(apiList.map(p => [p._id, p]));
    providersFromTours.forEach((p) => {
      if (!map.has(p._id)) map.set(p._id, p);
    });
    return Array.from(map.values());
  }, [providers, providersFromTours]);

  // Duration choices offered inside the filter panel
  const durationOptions = [
    { value: "", label: "Any Duration" },
    { value: "1-3", label: "1-3 Days" },
    { value: "4-7", label: "4-7 Days" },
    { value: "8-14", label: "8-14 Days" },
    { value: "15+", label: "15+ Days" }
  ];

  // Sorting choices offered inside the sort dropdown
  const sortOptions = [
    { value: "featured", label: "Featured" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "duration", label: "Duration" },
    { value: "rating", label: "Rating" }
  ];

  // Loads tours matching the currently selected filters from the API
  const fetchTours = async () => {
    setLoading(true);
    try {
      const params = {
        destination: selectedDestination || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        provider: selectedProvider || undefined,
      };

      const res = await toursApi.getAll(params);
      if (res.success) {
        setTours(res.data);
      } else {
        setTours([]);
        console.error(res.message);
      }
    } catch (err) {
      console.error("Failed to fetch tours", err);
      setTours([]);
    } finally {
      setLoading(false);
    }
  };

  // Loads destinations and the first batch of tours once when the screen mounts
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const res = await destinationsApi.getAll();
        const arr = Array.isArray(res) ? res : res.data || [];
        setDestinations(arr);
      } catch (err) {
        console.error("Failed to fetch destinations", err);
        setDestinations([]);
      }
    };
    fetchDestinations();
    fetchTours();
  }, []);

  // Reloads tours whenever a primary filter changes
  useEffect(() => {
    fetchTours();
  }, [selectedDestination, selectedProvider, minPrice, maxPrice]);

  // Resets the page number whenever the visible result set changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedDestination, selectedProvider, minPrice, maxPrice, search, duration, sortBy]);

  // Clears every filter back to its default value
  const clearFilters = () => {
    setSelectedDestination("");
    setSelectedProvider("");
    setSearch("");
    setMinPrice("");
    setMaxPrice("");
    setDuration("");
  };

  const hasActiveFilters = selectedDestination || selectedProvider || search || minPrice || maxPrice || duration;

  // Applies provider, duration and text filters then sorts the packages
  const processedTours = useMemo(() => {
    let pairs = tours.flatMap(tour =>
      (tour.packages || []).map(pkg => ({ tour, pkg }))
    );

    // Provider filter fallback that tolerates several backend shapes
    if (selectedProvider) {
      pairs = pairs.filter(({ tour, pkg }) => {
        const tid = tour?.provider?._id || tour?.providerId || tour?.provider || tour?.provider_id;
        const tname = tour?.provider?.name || tour?.providerName;
        const pid = pkg?.provider?._id || pkg?.providerId || pkg?.provider || pkg?.provider_id;
        const pname = pkg?.provider?.name || pkg?.providerName;
        return (
          tid === selectedProvider || pid === selectedProvider ||
          tname === selectedProvider || pname === selectedProvider
        );
      });
    }

    // Duration filter that understands ranges, day tokens and plain numbers
    if (duration) {
      const parseRange = (val) => {
        if (!val) return null;
        if (typeof val === 'number') return { min: val, max: val };
        const s = String(val).trim();
        if (s.endsWith('+')) {
          const n = parseInt(s, 10);
          return isNaN(n) ? null : { min: n, max: Infinity };
        }
        const parts = s.split('-').map(p => parseInt(p, 10));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          return { min: Math.min(parts[0], parts[1]), max: Math.max(parts[0], parts[1]) };
        }
        const only = parseInt(s, 10);
        return isNaN(only) ? null : { min: only, max: only };
      };

      const sel = parseRange(duration);
      pairs = pairs.filter(({ pkg }) => {
        const raw = pkg?.duration;
        if (raw == null) return false;
        if (typeof raw === 'number') {
          const v = raw;
          return sel ? (v >= sel.min && v <= sel.max) : true;
        }
        const text = String(raw);
        const rangeMatch = text.match(/(\d+)\s*-\s*(\d+)/);
        if (rangeMatch) {
          const a = parseInt(rangeMatch[1], 10);
          const b = parseInt(rangeMatch[2], 10);
          if (!isNaN(a) && !isNaN(b)) {
            const pkgRange = { min: Math.min(a, b), max: Math.max(a, b) };
            return sel ? (pkgRange.min <= sel.max && pkgRange.max >= sel.min) : true;
          }
        }

        const dayTokenMatch = text.match(/(\d+)\s*(d|day)/i) || text.match(/(\d+)\s*D/i);
        if (dayTokenMatch) {
          const days = parseInt(dayTokenMatch[1], 10);
          if (!isNaN(days)) {
            return sel ? (days >= sel.min && days <= sel.max) : true;
          }
        }

        const firstNum = (text.match(/\d+/) || [null])[0];
        if (firstNum) {
          const days = parseInt(firstNum, 10);
          if (!isNaN(days)) {
            return sel ? (days >= sel.min && days <= sel.max) : true;
          }
        }

        return false;
      });
    }

    // Text search across tour, package, destination and provider fields
    if (search && search.trim()) {
      const query = search.trim().toLowerCase();
      pairs = pairs.filter(({ tour, pkg }) => {
        const haystack = [
          tour?.title,
          tour?.subtitle,
          tour?.description,
          pkg?.name,
          tour?.destination?.name,
          tour?.provider?.name,
          tour?.provider?.companyName,
          tour?.providerName,
          pkg?.provider?.name,
          pkg?.provider?.companyName,
          pkg?.providerName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    // Applies the chosen sort order to the filtered pairs
    switch (sortBy) {
      case "price-low":
        pairs.sort((a, b) => (a.pkg.price || 0) - (b.pkg.price || 0));
        break;
      case "price-high":
        pairs.sort((a, b) => (b.pkg.price || 0) - (a.pkg.price || 0));
        break;
      case "rating":
        pairs.sort((a, b) => (b.tour.rating || 0) - (a.tour.rating || 0));
        break;
      case "duration":
        pairs.sort((a, b) => parseDurationDays(a.pkg.duration) - parseDurationDays(b.pkg.duration));
        break;
      case "featured":
        pairs.sort((a, b) => (b.tour.isFeatured ? 1 : 0) - (a.tour.isFeatured ? 1 : 0));
        break;
      default:
        break;
    }

    return pairs;
  }, [tours, sortBy, selectedProvider, duration, search]);

  // Slices the processed list down to the page that should be shown
  const totalPages = Math.ceil(processedTours.length / itemsPerPage);
  const paginatedTours = processedTours.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Picks a primary image for a tour and falls back to a default photo
  const getImageUrl = (tour) => {
    const primaryImage = tour.images?.find((img) => img.isPrimary) || tour.images?.[0];
    let imageUrl = primaryImage?.url || tour.imageUrl || "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80";
    return imageUrl?.startsWith("http") ? imageUrl : `${API_BASE}${imageUrl}`;
  };

  // Formats a numeric price as Ethiopian currency
  const formatPrice = (price) => {
    if (!price) return 'Contact for price';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Renders a compact star icon together with the tour rating
  const getRatingStars = (rating) => {
    if (!rating) return null;
    return (
      <div className="flex items-center space-x-1">
        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        <span className="text-sm font-medium">{rating}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="relative h-96 bg-gradient-to-br from-success-900 via-success-700 to-success-300">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=2070&q=80')" }}
        />
        <div className="relative z-10 flex items-center justify-center h-full text-center px-4">
          <div className="max-w-4xl">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Discover Extraordinary Tours
            </h2>
            <p className="text-xl text-neutral-200 mb-8">
              Explore breathtaking destinations with curated experiences tailored for unforgettable adventures
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-8">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search tours..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border-0 bg-neutral-50 rounded-xl text-lg focus:ring-2 focus:ring-success-500 focus:bg-white transition-all duration-300"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 px-4 py-2 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="bg-success-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                  !
                </span>
              )}
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center space-x-2 px-4 py-2 text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          {showFilters && (
            <div className="mt-6 p-4 bg-neutral-50 rounded-xl border border-neutral-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Destination
                  </label>
                  <select
                    value={selectedDestination}
                    onChange={(e) => setSelectedDestination(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
                  >
                    <option value="">All Destinations</option>
                    {destinations.map(dest => (
                      <option key={dest._id} value={dest._id}>
                        {dest.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Provider
                  </label>
                  <select
                    value={selectedProvider}
                    onChange={(e) => setSelectedProvider(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
                  >
                    <option value="">All Providers</option>
                    {providerOptions.map(provider => (
                      <option key={provider._id} value={provider._id}>
                        {provider.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Duration
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
                  >
                    {durationOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Min Price
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Max Price
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <p className="text-neutral-600 mb-4 sm:mb-0">
            Showing {paginatedTours.length} of {processedTours.length} tours
          </p>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-neutral-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm border-0 bg-transparent focus:ring-0"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-neutral-300 h-64 rounded-2xl mb-4"></div>
                <div className="h-4 bg-neutral-300 rounded mb-2"></div>
                <div className="h-4 bg-neutral-300 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginatedTours.length === 0 ? (
                <div className="col-span-full text-center py-16">
                  <div className="text-neutral-400 mb-4">
                    <Search className="w-16 h-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-neutral-600 mb-2">
                    No tours found
                  </h3>
                  <p className="text-neutral-500">
                    Try adjusting your filters or search terms
                  </p>
                </div>
              ) : (
                paginatedTours.map(({ tour, pkg }) => {
                  const imageUrl = getImageUrl(tour);
                  const hasDepartures = pkg.departures && pkg.departures.length > 0;

                  return (
                    <div
                      key={pkg._id}
                      className="group bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-neutral-100"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={imageUrl}
                          alt={tour.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3">
                          {tour.destination && (
                            <span className="bg-white/90 backdrop-blur-sm text-neutral-900 px-2 py-1 rounded-md text-xs font-medium flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              {tour.destination.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="mb-3">
                          {tour.subtitle && (
                            <p className="text-xs text-info-600 font-semibold uppercase tracking-wide mb-1">
                              {tour.subtitle}
                            </p>
                          )}
                          <h3 className="text-lg font-bold text-neutral-900 mb-1">
                            {pkg.name}
                          </h3>
                          {(tour?.provider?.name || pkg?.provider?.name || tour?.providerName || pkg?.providerName) && (
                            <p className="text-xs text-neutral-500 mb-2">
                              By {tour?.provider?.name || pkg?.provider?.name || tour?.providerName || pkg?.providerName}
                            </p>
                          )}
                          <p className="text-neutral-600 text-sm leading-relaxed line-clamp-2">
                            {tour.description || "We offer more than just a journey that promises to help find future dreams and relationships."}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3 text-xs text-neutral-500">
                            {pkg.duration && (
                              <span className="flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {pkg.duration}
                              </span>
                            )}
                            {hasDepartures && (
                              <span className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1" />
                                {pkg.departures.length} dates
                              </span>
                            )}
                          </div>
                          {getRatingStars(tour.rating)}
                        </div>

                        <div className="flex items-center justify-between border-t border-neutral-100 pt-4">
                          <div>
                            <span className="text-xl font-bold text-neutral-900">
                              {formatPrice(pkg.price)}
                            </span>
                            {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                              <span className="text-sm text-neutral-500 line-through ml-2">
                                {formatPrice(pkg.originalPrice)}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => navigate(`/destinations/tours/${tour._id}?packageId=${pkg._id}`)}
                            className="flex items-center space-x-1 text-success-600 hover:text-success-900 font-semibold text-sm group/btn"
                          >
                            <span>Learn More</span>
                            <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-12">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg border border-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
                >
                  Previous
                </button>

                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-4 py-2 rounded-lg ${currentPage === i + 1
                      ? 'bg-success-600 text-white'
                      : 'border border-neutral-300 hover:bg-neutral-50'
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-lg border border-neutral-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Tours;
