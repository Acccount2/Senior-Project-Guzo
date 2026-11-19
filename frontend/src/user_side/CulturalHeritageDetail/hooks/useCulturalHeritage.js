import { useState, useEffect } from 'react';
import { culturalHeritageApi } from '../../../shared/api/api';

export const useCulturalHeritage = (id) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCulturalHeritage = async () => {
      try {
        setLoading(true);
        const response = await culturalHeritageApi.getPublicById(id);
        // The public API returns the document directly, not nested under `data`.
        // The admin API returns it under `data`, so we check for both possibilities
        // for robustness, but expect `response` itself to be the data here.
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