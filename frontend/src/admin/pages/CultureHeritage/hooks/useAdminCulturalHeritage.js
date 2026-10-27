import { useState } from 'react';
import { culturalHeritageApi } from '../api/culturalHeritageApi';

export const useAdminCulturalHeritage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createCulturalHeritage = async (heritageData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await culturalHeritageApi.create(heritageData);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create cultural heritage');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCulturalHeritage = async (id, heritageData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await culturalHeritageApi.update(id, heritageData);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update cultural heritage');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteCulturalHeritage = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await culturalHeritageApi.delete(id);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete cultural heritage');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async (id) => {
    try {
      setLoading(true);
      setError(null);
      const response = await culturalHeritageApi.togglePublish(id);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle publish status');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createCulturalHeritage,
    updateCulturalHeritage,
    deleteCulturalHeritage,
    togglePublish,
  };
};