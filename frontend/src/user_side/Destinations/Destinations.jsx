import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { destinationsApi, categoriesApi } from "../../shared/api/api";
import DestinationCard from "../../shared/ui/DestinationCard";
import Pagination from "../../shared/ui/Pagination";
import LoadingSpinner from "../../shared/ui/LoadingSpinner";
import ErrorMessage from "../../shared/ui/ErrorMessage";
import { Link, useNavigate } from "react-router-dom";
import { overlay } from "../../shared/theme/colors.js";
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  Sparkles, 
  X, 
  Users, 
  Clock, 
  DollarSign, 
  Star,
  Phone,
  Mail,
  MessageCircle,
  TrendingUp,
  Heart
} from "lucide-react";

// Modern Parallax Hero Component
const ParallaxHero = ({ title }) => {
  const ref = React.useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  return (
    <div ref={ref} className="relative w-full h-[70vh] min-h-[600px] overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-[url('/bluenile.jpg')] bg-cover bg-center bg-fixed"
        style={{ y, opacity }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/50" />
      </motion.div>
      
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-light mb-6 border border-white/20"
          >
            <Sparkles size={16} />
            Discover Ethiopia's Hidden Gems
          </motion.div>
          
          <motion.h1
            className="text-5xl md:text-7xl font-bold mb-6 tracking-tight"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="text-success-400">Guzo</span>
          </motion.h1>
          
          <motion.p
            className="text-xl md:text-2xl font-light mb-8 leading-relaxed text-white/90"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Journey through ancient lands, vibrant cultures, and breathtaking landscapes
          </motion.p>
          
          <motion.div
            className="w-24 h-1 bg-success-400 mx-auto"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
          />
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
      >
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
          <motion.div
            className="w-1 h-3 bg-white/70 rounded-full mt-2"
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </div>
      </motion.div>
    </div>
  );
};

const Destinations = () => {
  const navigate = useNavigate();
  const [destinations, setDestinations] = React.useState([]);
  const [categories, setCategories] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [pagination, setPagination] = React.useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [filters, setFilters] = React.useState({
    page: 1,
    limit: 12,
    sortBy: "createdAt",
    sortOrder: "desc",
    categoryId: null,
    priceRange: "all", 
    search: "",
  });

  const [sidebarFilters, setSidebarFilters] = React.useState({
    tourSearch: "",
    destination: "",
    date: "",
  });

  // Fetch destinations with improved search logic
  const fetchDestinations = async () => {
    try {
      setLoading(true);
      setError(null);

      let queryFilters = { ...filters };

      // Handle search with partial matching
      if (filters.search && filters.search.trim() !== "") {
        queryFilters.search = filters.search.trim();
        queryFilters.searchType = "partial"; // Add this to indicate partial matching
      }

      if (filters.priceRange !== "all") {
        if (filters.priceRange.endsWith("+")) {
          queryFilters.minPrice = Number(filters.priceRange.replace("+", ""));
          queryFilters.maxPrice = 1000000;
        } else {
          const range = filters.priceRange.split("-");
          queryFilters.minPrice = Number(range[0]);
          queryFilters.maxPrice = Number(range[1]);
        }
      }

      const response = await destinationsApi.getAll(queryFilters);
      setDestinations(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch destinations");
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await categoriesApi.getAll();
      setCategories(response.data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  };

  React.useEffect(() => {
    fetchDestinations();
  }, [filters]);

  React.useEffect(() => {
    fetchCategories();
  }, []);

  const handleSortChange = (sortOption) => {
    if (sortOption === "date") setFilters({ ...filters, sortBy: "createdAt", sortOrder: "desc", page: 1 });
    else if (sortOption === "name") setFilters({ ...filters, sortBy: "name", sortOrder: "asc", page: 1 });
    else if (sortOption === "popular") setFilters({ ...filters, sortBy: "ratingAvg", sortOrder: "desc", page: 1 });
  };

  const handleCategoryChange = (categoryId) => {
    setFilters({ ...filters, categoryId, page: 1 });
  };

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Improved search handler with better UX
  const handleSearchChange = (value) => {
    // If value is empty, clear the search and show all destinations
    if (!value.trim()) {
      const { search, ...rest } = filters;
      setFilters({ ...rest, page: 1 });
    } else {
      setFilters({ ...filters, search: value, page: 1 });
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({
      page: 1,
      limit: 12,
      sortBy: "createdAt",
      sortOrder: "desc",
      categoryId: null,
      priceRange: "all",
      search: "",
    });
    setSidebarFilters({
      tourSearch: "",
      destination: "",
      date: "",
    });
  };

  // Check if any filters are active
  const hasActiveFilters = filters.search || filters.categoryId;

  // Map the active sort back to the dropdown value
  const sortValue =
    filters.sortBy === "name" ? "name" : filters.sortBy === "ratingAvg" ? "popular" : "date";

  if (error)
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <ErrorMessage message={error} onRetry={fetchDestinations} />
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-white">
      <ParallaxHero title="Explore With Us" />

      {/* Modern Filters Bar */}
      <motion.div
        className="bg-white/90 backdrop-blur-xl shadow-2xl -mt-16 mx-auto max-w-6xl rounded-3xl p-6 flex flex-wrap justify-between items-center gap-4 z-10 relative border border-white/20"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        {/* Search Input */}
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400" size={20} />
          <input
            type="text"
            placeholder="Search destinations, experiences..."
            value={filters.search || ""}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/80 border border-neutral-200 text-neutral-700 placeholder-neutral-500 text-sm focus:outline-none focus:ring-2 focus:ring-success-500 focus:border-transparent transition-all duration-300"
          />
          {filters.search && (
            <button
              onClick={() => handleSearchChange("")}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
 <div className="flex items-center gap-4">
          {/* Category Filter */}
          <div className="relative">
            <select
              value={filters.categoryId || ""}
              onChange={(e) => handleCategoryChange(e.target.value || null)}
              className="px-6 py-4 rounded-2xl text-sm font-medium transition-all duration-300 bg-white/80 border border-neutral-200 text-neutral-700 hover:bg-success-500 hover:text-white hover:border-success-500 appearance-none pr-8 cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
            <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-neutral-400" size={16} />
          </div>

       {/* Sort Options */}
          <div className="relative">
            <select
              value={sortValue}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-6 py-4 rounded-2xl text-sm font-medium transition-all duration-300 bg-white/80 border border-neutral-200 text-neutral-700 hover:bg-success-500 hover:text-white hover:border-success-500 appearance-none pr-8 cursor-pointer"
            >
              <option value="date">Newest First</option>
              <option value="name">Sort A-Z</option>
              <option value="popular">Most Popular</option>
            </select>
            <TrendingUp className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-neutral-400" size={16} />
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={clearAllFilters}
              className="px-6 py-4 rounded-2xl text-sm font-medium transition-all duration-300 bg-danger-500 text-white hover:bg-danger-600 flex items-center gap-3"
            >
              <X size={16} />
              Clear Filters
            </motion.button>
    )}
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Destinations List */}
        <div className="lg:col-span-3">
          {/* Active Filters Display */}
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap items-center gap-3 mb-6"
            >
              <span className="text-sm text-neutral-600 font-medium">Active filters:</span>
              {filters.search && (
                <span className="inline-flex items-center gap-2 bg-success-100 text-success-800 text-sm px-3 py-1 rounded-full">
                  Search: "{filters.search}"
                  <button onClick={() => handleSearchChange("")} className="hover:text-success-900">
                    <X size={14} />
                  </button>
                </span>
              )}
              {filters.categoryId && (
                <span className="inline-flex items-center gap-2 bg-info-100 text-info-800 text-sm px-3 py-1 rounded-full">
                  Category: {categories.find(cat => cat._id === filters.categoryId)?.name}
                  <button onClick={() => handleCategoryChange(null)} className="hover:text-info-900">
                    <X size={14} />
                  </button>
                </span>
              )}
            </motion.div>
          )}

          {loading && (
            <div className="flex justify-center items-center py-20">
              <LoadingSpinner text="Discovering Ethiopian treasures..." />
            </div>
          )}
          
          {!loading && destinations.length > 0 && (
            <>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8 mb-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                {destinations.map((destination, index) => (
                  <motion.div
                    key={destination._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                  >
                    <DestinationCard
                      destination={destination}
                      className="rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
                    />
                  </motion.div>
                ))}
              </motion.div>
              
              {pagination.totalPages > 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="flex justify-center"
                >
                  <Pagination pagination={pagination} onPageChange={handlePageChange} />
                </motion.div>
              )}
            </>
          )}
          
          {!loading && destinations.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-24 h-24 bg-neutral-100 rounded-3xl flex items-center justify-center mb-6">
                <MapPin className="text-neutral-400" size={40} />
              </div>
              <h3 className="text-2xl font-bold text-neutral-900 mb-3">No Destinations Found</h3>
              <p className="text-neutral-600 max-w-md mb-6">
                {hasActiveFilters 
                  ? "No destinations match your current filters. Try adjusting your search criteria."
                  : "No destinations available at the moment. Please check back later."
                }
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="px-6 py-3 bg-success-600 text-white rounded-2xl hover:bg-success-700 transition-colors font-medium"
                >
                  Clear All Filters
                </button>
              )}
            </motion.div>
          )}
        </div>

        {/* Enhanced Glassmorphic Sidebar */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:sticky lg:top-8 w-full lg:w-auto p-8 rounded-3xl backdrop-blur-2xl bg-white/20 shadow-2xl border border-white/30 transition-all duration-500 hover:shadow-3xl"
          style={{
            background: `linear-gradient(135deg, ${overlay.white25} 0%, ${overlay.white10} 100%)`,
            boxShadow: `0 8px 32px 0 ${overlay.shadow}`
          }}
        >
          <div className="text-center mb-4">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-success-600 to-primary-600 bg-clip-text text-transparent mb-3">
              Travel Tips
            </h3>
            {/* <p className="text-neutral-700 text-sm">Build a smart plan in minutes</p> */}
          </div>
          

          {/* Travel Essentials */}
          <div className="mb-8 rounded-2xl bg-white/50 border border-white/30 p-4">
            <h4 className="text-sm font-normal text-neutral-900 mb-3">Travel Essentials</h4>
            <ul className="space-y-2 text-sm text-neutral-700">
              <li className="flex items-center gap-3 leading-relaxed">
                <DollarSign size={18} strokeWidth={2.5} className="text-primary-600 shrink-0" />
                ATMs in major cities; carry cash for rural areas
              </li>
              <li className="flex items-center gap-3 leading-relaxed">
                <Heart size={18} strokeWidth={2.5} className="text-primary-600 shrink-0" />
                Respect local customs at religious sites
              </li>
            </ul>
          </div>

          {/* Local Insights */}
          <div className="mb-8 rounded-2xl bg-gradient-to-br from-primary-50 to-white/70 border border-primary-100 p-4">
            <h4 className="text-sm font-semibold text-primary-800 mb-2">Local Insights</h4>
            <ul className="space-y-2 text-xs text-neutral-700">
              <li>• Coffee ceremonies are a must ask your guide to arrange one.</li>
              <li>• Markets are best in the morning; Sundays are busiest.</li>
            </ul>
          </div>

          {/* Support */}
          <div className="mb-8 rounded-2xl bg-white/50 border border-white/30 p-4">
            <h4 className="text-sm font-semibold text-neutral-900 mb-3">Need Help?</h4>
            <div className="flex flex-col gap-2 text-xs text-neutral-700">
              <a href="/help" className="flex items-center gap-2 hover:text-primary-700 transition-colors">
                <MessageCircle size={14} className="text-primary-600" /> Help Center
              </a>
              <a href="tel:+251911234567" className="flex items-center gap-2 hover:text-primary-700 transition-colors">
                <Phone size={14} className="text-primary-600" /> +251 911 234 567
              </a>
              <a href="mailto:hello@guzo.com" className="flex items-center gap-2 hover:text-primary-700 transition-colors">
                <Mail size={14} className="text-primary-600" /> hello@guzo.com
              </a>
            </div>
          </div>

          {/* CTA Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-success-600 to-primary-600 text-white font-bold py-4 rounded-2xl hover:from-success-700 hover:to-primary-700 transition-all duration-300 transform shadow-lg hover:shadow-xl flex items-center justify-center gap-3 group backdrop-blur-sm"
            onClick={() => navigate('/itinerary-builder')}
          >
            <span>Start Planning</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </motion.aside>
      </div>
    </div>
  );
};

export default Destinations;