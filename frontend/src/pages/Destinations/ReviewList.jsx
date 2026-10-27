import React, { useState, useMemo } from 'react';
import { Star, User, MoreHorizontal, CheckCircle, ChevronDown } from 'lucide-react';
import { assetBase } from '../../api/api';

const ReviewList = ({ reviews }) => {
  const [showAll, setShowAll] = useState(false);

  const API_BASE = import.meta.env.VITE_API_BASE_URL || assetBase;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 4) return 'text-lime-600';
    if (rating >= 3) return 'text-yellow-600';
    if (rating >= 2) return 'text-orange-600';
    return 'text-red-600';
  };

  const sortedReviews = useMemo(() => {
    if (!reviews) return [];
    return [...reviews].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [reviews]);

  if (!reviews || reviews.length === 0) {
    return (
      <div className="text-center py-12 px-6">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No reviews yet</h3>
        <p className="text-gray-500 max-w-sm mx-auto">
          Be the first to share your experience and help other travelers
        </p>
      </div>
    );
  }

  const reviewsToShow = showAll ? sortedReviews : sortedReviews.slice(0, 1);

  return (
    <div className="space-y-6">
      {/* Reviews Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-medium text-gray-900">Traveler Reviews</h2>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 text-yellow-400 fill-current" /> 
              <span className="text-lg font-semibold text-gray-900">
                {(reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length).toFixed(1)}
              </span>
            </div>
            <span className="text-gray-500">•</span>
            <span className="text-gray-600">{reviews.length} reviews</span>
          </div>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid gap-6">
        {reviewsToShow.map((review) => (
          <div 
            key={review._id} 
            className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300"
          >
            {/* Review Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {review.user.avatar ? (
                    <img 
                      src={review.user.avatar.startsWith('http') ? review.user.avatar : `${assetBase}${review.user.avatar}`} 
                      alt={review.user.firstName} 
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" 
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-gray-500 border-2 border-white shadow-sm">
                      <User className="w-6 h-6" />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-white fill-current" />
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">
                      {review.user.firstName} {review.user.lastName}
                    </h4>
                    <span className="text-gray-400">•</span>
                    <span className={`text-sm font-semibold ${getRatingColor(review.rating)}`}>
                      {review.rating}.0
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p>
                </div>
              </div>
              
              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <MoreHorizontal className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* Rating Stars */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                  />
                ))}
              </div>
            </div>

            {/* Review Content */}
            <p className="text-gray-700 leading-relaxed text-[15px] line-clamp-3 hover:line-clamp-none transition-all cursor-pointer">
              {review.comment}
            </p>

           
          </div>
        ))}
      </div>

      {reviews.length > 1 && (
        <div className="text-center mt-8">
          <button
            onClick={() => setShowAll(!showAll)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 hover:border-gray-400 text-gray-700 rounded-xl font-medium transition-all duration-200 hover:shadow-md active:scale-95"
          >
            {showAll ? 'Show Less' : `Show All ${reviews.length} Reviews`}
            <ChevronDown className={`w-5 h-5 transition-transform ${showAll ? 'rotate-180' : ''}`} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ReviewList;