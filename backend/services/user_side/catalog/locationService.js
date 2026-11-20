// services/destinations/locationService.js
import axios from 'axios';
import Location from '../../../models/catalog/Location.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';
import dotenv from 'dotenv';
dotenv.config();

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

// Get all locations with destination counts
export const getLocations = async (query = {}) => {
  const { region, search, sortBy = 'createdAt', sortOrder = 'desc' } = query;
  const filter = {};

  if (region) {
    filter.region = new RegExp(region, 'i');
  }

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [
      { city: regex },
      { region: regex },
      { address: regex }
    ];
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const locations = await Location.find(filter).sort(sort);

  // Get destination count for each location
  const locationsWithCount = await Promise.all(
    locations.map(async (location) => {
      const destinationCount = await Destination.countDocuments({
        location: location._id,
        isActive: true
      });
      return {
        ...location.toObject(),
        destinationCount
      };
    })
  );

  return locationsWithCount;
};

// Get location by ID (with weather + POIs)
export const getLocationById = async (id) => {
  const location = await Location.findById(id);

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  // 1. Get coordinates of the location using Nominatim
  const geoRes = await axios.get('https://nominatim.openstreetmap.org/search', {
    params: {
      q: location.city,
      format: 'json',
      limit: 1,
    },
    headers: {
      'User-Agent': 'ExploreEthiopia/1.0 (enuahmed68@gmail.com)',
    },
  });

  if (!geoRes.data.length) {
    throw new AppError('Coordinates not found', 404);
  }

  const { lat, lon } = geoRes.data[0];

  // 2. Fetch weather from OpenWeather
  let weather = null;
  if (OPENWEATHER_API_KEY) {
    try {
      const weatherRes = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
        params: { lat, lon, appid: OPENWEATHER_API_KEY, units: 'metric' },
      });
      weather = weatherRes.data;
    } catch (err) {
      console.warn('Failed to fetch weather:', err.message);
    }
  } else {
    console.warn('OpenWeather API key not set. Skipping weather fetch.');
  }

  // 3. Fetch POIs using Overpass API (within 2km)
  const overpassQuery = `
      [out:json];
      (
        node["tourism"~"attraction|museum|gallery"](around:2000,${lat},${lon});
        node["amenity"~"restaurant|cafe|bar"](around:2000,${lat},${lon});
      );
      out;
    `;

  let pois = [];
  try {
    const poiRes = await axios.post(
      'https://overpass-api.de/api/interpreter',
      overpassQuery,
      { headers: { 'Content-Type': 'text/plain' } }
    );

    pois = poiRes.data.elements.map((el) => ({
      name: el.tags?.name || 'Unnamed',
      type: el.tags?.tourism || el.tags?.amenity || 'unknown',
      lat: el.lat,
      lon: el.lon,
    }));
  } catch (poiError) {
    console.warn('Overpass API failed, returning without POIs.');
  }

  return {
    ...location.toObject(),
    coordinates: { lat, lon },
    weather,
    pois,
  };
};
