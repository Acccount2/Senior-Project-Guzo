// Hook that loads a single cultural heritage record for a given id from the
// public API and exposes the data together with loading and error flags.
import { useState, useEffect } from 'react';
import { culturalHeritageApi } from '../../../shared/api/api';

export const useCulturalHeritage = (id) => {
  // Heritage payload and request status for the given id
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Loads the heritage record and accepts either response shape
    const fetchCulturalHeritage = async () => {
      try {
        setLoading(true);
        const response = await culturalHeritageApi.getPublicById(id);
        setData(response.data || response);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch cultural heritage');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCulturalHeritage();
    }
  }, [id]);

  return { data, loading, error };
};
