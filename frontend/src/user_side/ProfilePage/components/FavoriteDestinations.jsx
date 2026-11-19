import React from "react";
import { assetBase } from "../../../shared/api/api";
import { Heart, MapPin, Star, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../shared/context/AuthContext";

export const FavoriteDestinations = () => {
  const { user } = useAuth();

  if (!user) return null;

  // Get destinations and tours from user preferences
  const favoriteDestinations = user?.preferences?.favoriteDestinations || [];
  const favoriteTours = user?.preferences?.favoriteTours || [];
  
  // Filter out any null/undefined favorites (in case some IDs didn't populate)
  const validDestinations = favoriteDestinations.filter(fav => fav && fav._id && fav.name);
  const validTours = favoriteTours.filter(fav => fav && fav._id && (fav.name || fav.title));
  
  // Debug log to see what we're getting
  React.useEffect(() => {
    if (favoriteDestinations.length > 0 || favoriteTours.length > 0) {
      console.log('Raw destinations:', favoriteDestinations);
      console.log('Raw tours:', favoriteTours);
      console.log('Valid destinations:', validDestinations);
      console.log('Valid tours:', validTours);
    }
  }, [favoriteDestinations, favoriteTours]);

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-neutral-900">My Wishlist</h2>
        <div className="flex items-center text-sm text-neutral-500">
          <Heart className="w-4 h-4 mr-1 text-danger-500" />
          {validDestinations.length + validTours.length} items
        </div>
      </div>

      {(validDestinations.length === 0 && validTours.length === 0) ? (
        <div className="text-center py-12">
          <Heart className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-neutral-900 mb-2">Your wishlist is empty</h3>
          <p className="text-neutral-500 mb-6">Start exploring and add destinations and tours to your wishlist</p>
          <button className="px-6 py-3 bg-gradient-to-r from-primary-500 to-teal-600 text-white font-medium rounded-xl hover:from-primary-600 hover:to-teal-700 transition-all duration-200">
            Explore Destinations
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Destinations Section */}
          {validDestinations.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4 flex items-center">
                <div className="w-1 h-6 bg-primary-500 rounded-full mr-3"></div>
                Destinations ({validDestinations.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {validDestinations.map((destination) => (
            <div key={destination._id} className="group relative bg-white rounded-xl border border-neutral-200 overflow-hidden hover:shadow-lg transition-all duration-300">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={
                    destination.images?.[0]?.url?.startsWith('http')
                      ? destination.images[0].url
                      : destination.images?.[0]?.url ? `${(import.meta.env.VITE_API_BASE_URL || assetBase)}${destination.images[0].url}` : "https://images.pexels.com/photos/5011647/pexels-photo-5011647.jpeg"
                  }
                  alt={destination.images?.[0]?.alt || destination.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute bottom-3 left-3">
                  {/* <span className="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-medium text-neutral-800 rounded-full">
                    {destination.category?.name || "Unknown"}
                  </span> */}
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-semibold text-neutral-900 mb-1 group-hover:text-primary-600 transition-colors">
                  {destination.name}
                </h3>
                <div className="flex items-center text-sm text-neutral-500 mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  {destination.location?.city || destination.location?.name || (typeof destination.location === 'string' ? destination.location : 'Location not specified')}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                    <span className="text-sm font-medium text-neutral-900">{destination.ratingAvg || 0}</span>
                  </div>
                  <Link 
                    to={`/destinations/${destination._id}`}
                    className="flex items-center text-xs text-primary-600 hover:text-primary-700 font-medium group"
                  >
                    <span className="mr-1">View Details</span>
                    <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
                ))}
              </div>
            </div>
          )}

          {/* Tours Section */}
          {validTours.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4 flex items-center">
                <div className="w-1 h-6 bg-info-500 rounded-full mr-3"></div>
                Tours & Packages ({validTours.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {validTours.map((tour) => (
                  <div key={tour._id} className="group relative bg-white rounded-xl border border-neutral-200 overflow-hidden hover:shadow-lg transition-all duration-300">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={
                          tour.images?.[0]?.url?.startsWith('http')
                            ? tour.images[0].url
                            : tour.images?.[0]?.url ? `${(import.meta.env.VITE_API_BASE_URL || assetBase)}${tour.images[0].url}` : "https://images.pexels.com/photos/4353813/pexels-photo-4353813.jpeg"
                        }
                        alt={tour.images?.[0]?.alt || tour.name || tour.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute bottom-3 left-3">
                        <span className="px-2 py-1 bg-info-500/90 backdrop-blur-sm text-xs font-medium text-white rounded-full">
                          Tour Package
                        </span>
                      </div>
                      {/* <div className="absolute top-3 right-3">
                        <span className="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-medium text-neutral-800 rounded-full">
                          {/* Display price from the first package if available 
                          {tour.packages && tour.packages.length > 0 
                            ? `$${tour.packages[0].price}` 
                            : 'Price N/A'}
                        </span>
                      </div> */}
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-neutral-900 mb-1 group-hover:text-info-600 transition-colors">
                        {tour.name || tour.title}
                      </h3>
                      <div className="flex items-center text-sm text-neutral-500 mb-2">
                        <MapPin className="w-4 h-4 mr-1" />
                        {tour.destination?.name || 'Destination not specified'}
                      </div>
                      <div className="flex items-center justify-between">
                        {/* <div className="flex items-center text-sm text-neutral-500">
                          {/* Display duration from the first package if available 
                          <span>
                            {tour.packages && tour.packages.length > 0 
                              ? tour.packages[0].duration 
                              : 'Duration N/A'}
                          </span>
                        </div> */}
                        <Link 
                          to={`/destinations/tours/${tour._id}`}
                          className="flex items-center text-xs text-info-600 hover:text-info-700 font-medium group"
                        >
                          <span className="mr-1">View Details</span>
                          <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};