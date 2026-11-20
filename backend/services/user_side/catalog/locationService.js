// Location service for the catalog area.
// It lists locations with destination counts and enriches a single location
// with geocoded coordinates, the current weather and nearby points of interest.

import axios from 'axios';
import Location from '../../../models/catalog/Location.js';
import Destination from '../../../models/catalog/Destination.js';
import AppError from '../../../utils/AppError.js';
import dotenv from 'dotenv';
dotenv.config();

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

// Returns every location that matches the filters with a destination count added to each one.
// It supports region and free text filters plus a configurable sort order.
export const getLocations = async (query = {}) => {
  const { region, search, sortBy = 'createdAt', sortOrder = 'desc' } = query;
  const filter = {};

  if (region) {
    filter.region = new RegExp(region, 'i');
  }

  // Search across city, region and address when a search term is provided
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

  // Count the active destinations that reference each location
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

// Returns a single location with live enrichment data.
// It geocodes the city, fetches the current weather and collects nearby points of interest.
// The weather and point of interest lookups are best effort and never block the response.
// Throws an AppError when the location is missing or its coordinates cannot be resolved.
export const getLocationById = async (id) => {
  const location = await Location.findById(id);

  if (!location) {
    throw new AppError('Location not found', 404);
  }

  // Resolve the city coordinates through the Nominatim geocoding service
  const geoRes = await axios.get('https://nominatim.openstreetmap.org/search', {
    params: {
      q: location.city,
      format: 'json',
      limit: 1,
    },
    headers: {
      'User-Agent': 'Guzo/1.0 (enuahmed68@gmail.com)',
    },
  });

  if (!geoRes.data.length) {
    throw new AppError('Coordinates not found', 404);
  }

  const { lat, lon } = geoRes.data[0];

  // Fetch the current weather from OpenWeather when an API key is configured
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

  // Collect nearby points of interest through the Overpass API within a two kilometre radius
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
