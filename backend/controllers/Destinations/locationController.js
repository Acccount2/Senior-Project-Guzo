import axios from "axios";
import Location from "../../models/Destinations/Location.js";
import Destination from "../../models/Destinations/Destination.js";
import dotenv from 'dotenv';
dotenv.config();

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;


// Get all locations
export const getLocations = async (req, res) => {
  try {
    const { region } = req.query;
    const filter = {};
    
    if (region) {
      filter.region = new RegExp(region, 'i');
    }

    const locations = await Location.find(filter).sort({ city: 1 });
    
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

    res.json({
      success: true,
      data: locationsWithCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching locations',
      error: error.message
    });
  }
};
// Get location by ID (with weather + POIs)
export const getLocationById = async (req, res) => {
  try {
    const { id } = req.params;
    const location = await Location.findById(id);

    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    // 1. Get coordinates of the location using Nominatim
    const geoRes = await axios.get("https://nominatim.openstreetmap.org/search", {
      params: {
        q: location.city,
        format: "json",
        limit: 1,
      },
      headers: {
        "User-Agent": "ExploreEthiopia/1.0 (enuahmed68@gmail.com)",
      },
    });

    if (!geoRes.data.length) {
      return res.status(404).json({ message: "Coordinates not found" });
    }

    const { lat, lon } = geoRes.data[0];

// 2. Fetch weather from OpenWeather
let weather = null;
if (OPENWEATHER_API_KEY) {
  try {
    const weatherRes = await axios.get("https://api.openweathermap.org/data/2.5/weather", {
      params: { lat, lon, appid: OPENWEATHER_API_KEY, units: "metric" },
    });
    weather = weatherRes.data;
  } catch (err) {
    console.warn("Failed to fetch weather:", err.message);
  }
} else {
  console.warn("OpenWeather API key not set. Skipping weather fetch.");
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
        "https://overpass-api.de/api/interpreter",
        overpassQuery,
        { headers: { "Content-Type": "text/plain" } }
      );

      pois = poiRes.data.elements.map((el) => ({
        name: el.tags?.name || "Unnamed",
        type: el.tags?.tourism || el.tags?.amenity || "unknown",
        lat: el.lat,
        lon: el.lon,
      }));
    } catch (poiError) {
      console.warn("Overpass API failed, returning without POIs.");
    }

 res.status(200).json({
  success: true,
  data: {
    ...location.toObject(),
    coordinates: { lat, lon },
    weather,
    pois,
  }
});

  } catch (err) {
    console.error("Error fetching location details:", err.message);
    res.status(500).json({ message: "Error fetching location details" });
  }
};

// // Get single location by ID
// export const getLocationById = async (req, res) => {
//   try {
//     const location = await Location.findById(req.params.id);

//     if (!location) {
//       return res.status(404).json({
//         success: false,
//         message: 'Location not found'
//       });
//     }

//     // Get destinations in this location
//     const destinations = await Destination.find({ 
//       location: req.params.id, 
//       isActive: true 
//     })
//       .populate('category', 'name icon')
//       .sort({ ratingAvg: -1 });

//     res.json({
//       success: true,
//       data: {
//         ...location.toObject(),
//         destinations
//       }
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: 'Error fetching location',
//       error: error.message
//     });
//   }
// };

// Create new location
export const createLocation = async (req, res) => {
  try {
    const location = new Location(req.body);
    await location.save();

    res.status(201).json({
      success: true,
      data: location,
      message: 'Location created successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating location',
      error: error.message
    });
  }
};

// Update location
export const updateLocation = async (req, res) => {
  try {
    const location = await Location.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    res.json({
      success: true,
      data: location,
      message: 'Location updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating location',
      error: error.message
    });
  }
};

// Delete location
export const deleteLocation = async (req, res) => {
  try {
    // Check if location has destinations
    const destinationCount = await Destination.countDocuments({ 
      location: req.params.id 
    });

    if (destinationCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete location with existing destinations'
      });
    }

    const location = await Location.findByIdAndDelete(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    res.json({
      success: true,
      message: 'Location deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting location',
      error: error.message
    });
  }
};