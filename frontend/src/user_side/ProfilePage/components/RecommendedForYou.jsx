import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { recommendationsApi } from '../../../shared/api/api';
import RecommendationCard from '../../../shared/ui/RecommendationCard';

// Panel that shows the traveller personalised destination, tour and package picks
// derived from their saved preferences, itineraries and bookings.
export const RecommendedForYou = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [basedOn, setBasedOn] = useState([]);

  useEffect(() => {
    let isActive = true;

    const load = async () => {
      try {
        const { data } = await recommendationsApi.getMine();
        if (!isActive) return;
        setRecommendations(data?.recommendations || []);
        setBasedOn(data?.basedOn || []);
      } catch (err) {
        if (isActive) setError('Could not load your recommendations right now.');
      } finally {
        if (isActive) setLoading(false);
      }
    };

    load();
    return () => {
      isActive = false;
    };
  }, []);

  // Falls back to a generic subtitle when no interest signals are available.
  const subtitle = basedOn.length
    ? `Based on your interest in ${basedOn.join(' · ')}`
    : 'Popular picks from across Ethiopia';

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-5 h-5 text-primary-600" />
        <h2 className="text-2xl font-bold text-neutral-900">Recommended for You</h2>
      </div>
      <p className="text-sm text-neutral-500 mb-6">{subtitle}</p>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <p className="py-8 text-center text-neutral-500">{error}</p>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-12">
          <Sparkles className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-neutral-900 mb-2">Nothing to recommend yet</h3>
          <p className="text-neutral-500">
            Add destinations to your wishlist or save an itinerary and we'll suggest trips here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((rec) => (
            <RecommendationCard key={`${rec.type}-${rec.id}`} recommendation={rec} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendedForYou;
