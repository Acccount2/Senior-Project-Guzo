import { useState, useEffect } from 'react';
import { culturalHeritageApi } from '../api/culturalHeritageApi';

export const useCulturalHeritageList = (filters = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });

  const fetchCulturalHeritage = async (params = {}) => {
    try {
      setLoading(true);
      const response = await culturalHeritageApi.getAll({ ...filters, ...params });
      setData(response.culturalHeritage);
      setPagination({
        page: response.currentPage,
        totalPages: response.totalPages,
        total: response.total
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch cultural heritage list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCulturalHeritage();
  }, [filters]);

  const refetch = (newParams) => {
    fetchCulturalHeritage(newParams);
  };

  return { 
    data, 
    loading, 
    error, 
    pagination, 
    refetch 
  };
};