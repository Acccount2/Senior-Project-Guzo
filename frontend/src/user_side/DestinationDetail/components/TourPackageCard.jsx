// Tour package card. It renders a compact clickable tile for a single tour with
// a background image, a rating badge and a link into the tour detail screen.
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { assetBase } from '../../../shared/api/api';

const TourPackageCard = ({ tour }) => {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;

  // Builds a usable image url for the tour and falls back to a placeholder
  const getImageUrl = (tour) => {
    const primaryImage = tour.images?.find((img) => img.isPrimary) || tour.images?.[0];
    let imageUrl = primaryImage?.url || tour.imageUrl || "/placeholder-image.jpg";
    if (imageUrl && !imageUrl.startsWith("http") && !imageUrl.startsWith("/placeholder")) {
      return `${API_BASE}${imageUrl}`;
    }
    return imageUrl;
  };

  // Finds the package with the lowest price so the card can advertise it
  const cheapestPackage = tour.packages?.length > 0
    ? tour.packages.reduce((min, p) => (p.price < min.price ? p : min), tour.packages[0])
    : null;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 250, damping: 20 }}
      className="relative rounded-2xl overflow-hidden shadow-lg group h-80 md:h-96 cursor-pointer"
    >
      <img
        src={getImageUrl(tour)}
        alt={tour.title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

      <div className="absolute flex space-between gap-2 top-4 left-4 text-white">
        <Star className="w-4 h-4 fill-current text-orange-300" />
        <span className="font-semibold text-orange-200">{tour.rating ? tour.rating.toFixed(1) : 'New'}</span>
      </div>

      <div className="absolute bottom-0 p-6 text-white w-full">
        <h3 className="text-2xl font-bold mb-2">{tour.title}</h3>
        <p className="text-neutral-200 text-sm mb-4 line-clamp-2">
          {tour.shortDescription || tour.description}
        </p>

        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold">
          </p>
          <Link
            to={`/destinations/tours/${tour._id}`}
            className="inline-flex items-center gap-2 px-3 py-1 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-xl"
          >
            View Details
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default TourPackageCard;
