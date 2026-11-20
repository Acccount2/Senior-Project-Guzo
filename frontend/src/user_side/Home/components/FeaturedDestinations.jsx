// Horizontally scrollable showcase of featured tours fetched from the tours API.
// It manages loading state, arrow visibility based on scroll position, and
// offers left and right controls plus a link to the full tour list.

import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { adminToursApi, assetBase } from "../../../shared/api/api";
import { toast } from "react-hot-toast";
import { Star, MapPin, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

// Renders the featured tours carousel with navigation arrows and loading states.
const FeaturedDestinations = () => {
  // Holds the fetched tours plus the flags that drive the scroll arrows.
  const [featuredTours, setFeaturedTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const scrollContainerRef = useRef(null);
  const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;

  // Loads the featured tours once when the section mounts.
  useEffect(() => {
    fetchFeaturedTours();
  }, []);

  // Recomputes the arrow visibility on mount and whenever the window resizes.
  useEffect(() => {
    checkScrollButtons();
    window.addEventListener('resize', checkScrollButtons);
    return () => window.removeEventListener('resize', checkScrollButtons);
  }, [featuredTours]);

  // Requests the featured tours and stores them in state.
  const fetchFeaturedTours = async () => {
    try {
      setLoading(true);
      const response = await adminToursApi.getFeatured(8);
      if (response.success) {
        setFeaturedTours(response.data);
      } else {
        toast.error(response.message || "Failed to load featured tours");
      }
    } catch (error) {
      console.error("Error fetching featured tours:", error);
      toast.error(error.response?.data?.message || "Error loading featured tours");
    } finally {
      setLoading(false);
    }
  };

  // Builds a full image URL from a tour, falling back to a placeholder image.
  const getImageUrl = (tour) => {
    const primaryImage = tour.images?.find((img) => img.isPrimary) || tour.images?.[0];
    let imageUrl = primaryImage?.url || tour.imageUrl || "/placeholder-image.jpg";
    if (imageUrl && !imageUrl.startsWith("http") && !imageUrl.startsWith("/placeholder")) {
      return `${API_BASE}${imageUrl}`;
    }
    return imageUrl;
  };

  // Decides which arrows should be visible based on the current scroll offset.
  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setShowLeftArrow(scrollLeft > 0);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  // Scrolls the carousel one card to the left with a smooth animation.
  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  // Scrolls the carousel one card to the right with a smooth animation.
  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  // Tracks the scroll offset and refreshes the arrow visibility while scrolling.
  const handleScroll = () => {
    if (scrollContainerRef.current) {
      setScrollPosition(scrollContainerRef.current.scrollLeft);
      checkScrollButtons();
    }
  };

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <section className="py-[65px] bg-gradient-to-br from-white via-neutral-50 to-info-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-success-100 text-success-600 rounded-full text-sm font-medium mb-6">
            <Star size={16} className="fill-current" />
            Featured Tours
          </div>
          <h3 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
            Discover Ethiopia's
            <span className="bg-gradient-to-r from-success-600 to-black bg-clip-text text-transparent">
              {" "}
              Wonders
            </span>
          </h3>
          <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
            Experience the most breathtaking tours handpicked for unforgettable adventures
          </p>
        </div>
      </div>

      {featuredTours.length > 0 ? (
        <div className="relative max-w-7xl mx-auto">
          {showLeftArrow && (
            <button
              onClick={scrollLeft}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/90 hover:bg-white text-success-600 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {showRightArrow && (
            <button
              onClick={scrollRight}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/90 hover:bg-white text-success-600 rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
            >
              <ChevronRight size={24} />
            </button>
          )}

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex gap-6 overflow-x-auto scrollbar-hide px-6 lg:px-8 pb-6 snap-x snap-mandatory"
            style={{
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            {featuredTours.map((tour) => (
              <div
                key={tour._id}
                className="flex-shrink-0 w-[85vw] sm:w-[45vw] md:w-[35vw] lg:w-[28vw] xl:w-[23vw] snap-start"
              >
                <div className="group relative h-[450px] rounded-3xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500 overflow-hidden cursor-pointer">
                  <Link to={`/destinations/tours/${tour._id}`} className="block h-full">
                    <div className="absolute inset-0">
                      <img
                        src={getImageUrl(tour)}
                        alt={tour.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e) => (e.target.src = "/placeholder-image.jpg")}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    </div>

                    <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
                      <div className="flex items-center gap-2 text-sm font-medium text-white/90 mb-3">
                        <MapPin size={14} />
                        <span>
                          {typeof tour.destination === "object" && tour.destination
                            ? tour.destination.name
                            : typeof tour.destination === "string"
                            ? tour.destination
                            : "Ethiopia"}
                        </span>
                      </div>
                      <h3 className="text-xl mb-3 group-hover:text-success-300 transition-colors">
                        {tour.title}
                      </h3>
                      <p className="text-white/80 text-sm mb-4 line-clamp-2">
                        {tour.description?.substring(0, 100) + "..."}
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/destinations/tours"
              className="group inline-flex items-center gap-3 px-8 py-4 bg-transparent text-success-800 font-semibold rounded-full transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              View All Tours
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </div>
        </div>
      ) : (
        <div className="text-center py-16">No featured tours available.</div>
      )}
    </section>
  );
};

export default FeaturedDestinations;
