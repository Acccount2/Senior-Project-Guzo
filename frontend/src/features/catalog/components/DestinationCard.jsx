import React from 'react';

import { assetBase } from '../../../shared/api/api';

import { Link } from 'react-router-dom';
import { MapPin, Star, Clock, DollarSign } from 'lucide-react';

const DestinationCard = ({ destination }) => {
  const primaryImage = destination.images?.find(img => img.isPrimary) || destination.images?.[0];

  return (
    <Link to={`/destinations/${destination._id}`} className="group">
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden hover:shadow-lg transition-all duration-300 group-hover:-translate-y-1">
        {/* Image */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={primaryImage?.url || 'https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg'}
            alt={primaryImage?.alt || destination.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1">
            <div className="flex items-center space-x-1">
              <Star className="h-3 w-3 text-yellow-500 fill-current" />
              <span className="text-xs font-medium text-neutral-900">
                {destination.ratingAvg?.toFixed(1) ?? 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-lg font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors line-clamp-1">
              {destination.name}
            </h3>
          </div>

          <p className="text-neutral-600 text-sm mb-3 line-clamp-2">
            {destination.description}
          </p>

          <div className="flex items-center space-x-4 text-sm text-neutral-500 mb-3">
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4" />
              <span>{destination.location?.city}, {destination.location?.region}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4 text-primary-600" />
              <span className="text-sm font-medium text-neutral-900">
                {destination.region}
              </span>
            </div>
            {destination.categories && destination.categories.length > 0 && (
              <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-1 rounded-full">
                {destination.categories[0].name}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default DestinationCard;