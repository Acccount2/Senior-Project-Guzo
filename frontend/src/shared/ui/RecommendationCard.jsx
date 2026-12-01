// Compact recommendation card shared by the AI chat widget and the
// "Recommended for you" panel so a recommended item looks the same everywhere.

import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { assetBase } from '../api/api';

// Photo used when a catalog item has no image of its own.
const FALLBACK_IMAGE = 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg';

// Small label shown above the title for each recommendation type.
const TYPE_LABELS = {
  package: 'Tour Package',
  tour: 'Tour',
  destination: 'Destination',
};

// Resolve a stored image path to a full URL, falling back to a default photo.
const resolveImage = (url) => {
  if (!url) return FALLBACK_IMAGE;
  if (url.startsWith('http')) return url;
  return `${import.meta.env.VITE_API_BASE_URL || assetBase}${url}`;
};

const RecommendationCard = ({ recommendation }) => {
  const { type, title, subtitle, price, currency, image, url } = recommendation;

  return (
    <Link
      to={url}
      className="group flex items-center gap-3 bg-white border border-neutral-200 rounded-xl p-2 hover:shadow-md hover:border-primary-300 transition-all"
    >
      <img
        src={resolveImage(image)}
        alt={title}
        className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
      />
      <div className="min-w-0 flex-1">
        <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-primary-600">
          {TYPE_LABELS[type] || type}
        </span>
        <p className="text-sm font-semibold text-neutral-900 truncate">{title}</p>
        {subtitle && (
          <p className="text-xs text-neutral-500 truncate flex items-center gap-1">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            {subtitle}
          </p>
        )}
        {typeof price === 'number' && (
          <p className="text-xs font-medium text-neutral-900 mt-0.5">
            {price.toLocaleString()} {currency}
          </p>
        )}
      </div>
      <ArrowRight className="h-4 w-4 text-neutral-400 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
    </Link>
  );
};

export default RecommendationCard;
