// Review form. It lets a signed in traveler pick a star rating and write a
// comment, then submits the review for the given tour.
import React, { useState } from 'react';
import { Star, Send, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { reviewsApi } from '../../../shared/api/api';

// Collects a star rating and a comment and posts the review to the API
const ReviewForm = ({ tourId, onReviewSubmit }) => {
  // Star rating that will be submitted together with the comment
  const [rating, setRating] = useState(0);
  // Star rating shown while the pointer hovers over the stars
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Tracks focus on the text area to style its border
  const [focused, setFocused] = useState(false);

  // Human readable label for each possible star value
  const ratingLabels = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent'
  };

  // Validates the form then creates the review through the API
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    if (comment.trim().length < 5) {
      toast.error('Please write a more detailed review (at least 10 characters)');
      return;
    }

    setSubmitting(true);
    try {
      const reviewData = { tourId, rating, comment };
      const response = await reviewsApi.create(reviewData);

      if (response.success) {
        toast.success('Review submitted successfully! 🎉');
        setRating(0);
        setComment('');
        if (onReviewSubmit) {
          onReviewSubmit();
        }
      } else {
        toast.error(response.message || 'Failed to submit review');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'You may not be eligible to review this tour yet');
      console.error('Error submitting review:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm hover:shadow-lg transition-all duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-success-500 to-success-600 rounded-full flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-neutral-900">Share Your Experience</h3>
          <p className="text-neutral-500 text-sm">Help other travelers make better choices</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="block text-sm font-semibold text-neutral-900 mb-4">
            Overall Rating
          </label>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="relative group"
                >
                  <Star
                    className={`w-10 h-10 transition-all duration-200 ${
                      (hoverRating || rating) >= star 
                        ? 'text-yellow-400 fill-current scale-110' 
                        : 'text-neutral-300 hover:text-yellow-300'
                    }`}
                  />
                  <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="text-xs font-medium text-neutral-700 whitespace-nowrap">
                      {ratingLabels[star]}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-sm text-success-600 font-medium animate-pulse">
                {ratingLabels[rating]} - {rating}.0 stars
              </p>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="comment" className="block text-sm font-semibold text-neutral-900 mb-3">
            Your Review
          </label>
          <div className={`relative rounded-xl border-2 transition-all duration-200 ${
            focused ? 'border-success-500 bg-success-50/50' : 'border-neutral-200 hover:border-neutral-300'
          }`}>
            <textarea
              id="comment"
              rows="4"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="w-full p-4 bg-transparent rounded-xl resize-none focus:outline-none text-neutral-700 placeholder-neutral-400"
              placeholder="Tell us about your experience... What did you love? What could be improved?"
            />
            <div className="absolute bottom-3 right-3 text-xs text-neutral-400">
              {comment.length}/500
            </div>
          </div>
          <p className="text-xs text-neutral-500 mt-2">
            Minimum 5 characters. Be honest and helpful to other travelers.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting || rating === 0 || comment.trim().length < 5}
          className="w-full py-4 px-6 bg-gradient-to-r from-success-600 to-success-700 hover:from-success-700 hover:to-success-800 text-white font-semibold rounded-xl transition-all duration-200 disabled:from-neutral-400 disabled:to-neutral-500 disabled:cursor-not-allowed shadow-lg hover:shadow-xl disabled:shadow-none flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Submit Review
            </>
          )}
        </button>

        <p className="text-xs text-neutral-400 text-center mt-4">
          Your review will be publicly visible and help other travelers
        </p>
      </form>
    </div>
  );
};

export default ReviewForm;
