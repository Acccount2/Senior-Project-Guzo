// import api from './api'; // Assuming this is the setup file, it should import itself for the api instance.


// import axios from "axios";

// const API = axios.create({
//   baseURL: "http://localhost:3001"
// });

// export default API;
import axios from "axios";


// Prefer environment variable, otherwise fallback to localhost
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

const ASSET_BASE_URL =
  import.meta.env.VITE_ASSET_BASE_URL ||
  (API_BASE_URL.endsWith("/api") ? API_BASE_URL.slice(0, -4) : API_BASE_URL) ||
  "http://localhost:3001";

export const assetBase = ASSET_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
});



// Request interceptor for logging and auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Destinations API
export const destinationsApi = {
  getFeatured: async (limit = 8) => {
    const response = await api.get(`/destinations/featured?limit=${limit}`);
    return response.data;
  },
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (key === "categoryId") {
          params.append("category", value.toString());
        } else {
          params.append(key, value.toString());
        }
      }
    });

    const response = await api.get(`/destinations?${params.toString()}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/destinations/${id}`);
    return response.data;
  },
};

// Admin Destinations API
export const adminDestinationsApi = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (key === "categoryId") {
          params.append("category", value.toString());
        } else {
          params.append(key, value.toString());
        }
      }
    });
    const response = await api.get(`/admin/destinations?${params.toString()}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/admin/destinations/${id}`);
    return response.data;
  },

  create: async (destination) => {
    const response = await api.post('/admin/destinations/create', destination);
    return response.data;
  },

  update: async (id, destination) => {
    const response = await api.put(`/admin/destinations/${id}`, destination);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/destinations/${id}`);
    return response.data;
  },
  // New featured destination methods
  getFeatured: async (limit = 6) => {
    const response = await api.get(`/admin/destinations/featured?limit=${limit}`);
    return response.data;
  },

  toggleFeatured: async (id) => {
    const response = await api.patch(`/admin/destinations/${id}/toggle-featured`);
    return response.data;
  },

  updateFeaturedOrder: async (destinations) => {
    const response = await api.patch('/admin/destinations/update-featured-order', { destinations });
    return response.data;
  }
};

// Categories API
export const categoriesApi = {
  getAll: async () => {
    const response = await api.get('/categories');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },

  create: async (category) => {
    const response = await api.post('/categories', category);
    return response.data;
  },

  update: async (id, category) => {
    const response = await api.put(`/categories/${id}`, category);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  }
};

// Locations API
export const locationsApi = {
  getAll: async (params = {}) => {
    const response = await api.get("/destinations/locations", { params });
    return response.data; // { success, data, ... }
  },

  getById: async (id) => {
    const response = await api.get(`/destinations/locations/${id}`);
    return response.data;
  },

  create: async (location) => {
    const response = await api.post('/destinations/locations', location);
    return response.data;
  },

  update: async (id, location) => {
    const response = await api.put(`/destinations/locations/${id}`, location);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/destinations/locations/${id}`);
    return response.data;
  }
};

// Tours API
export const toursApi = {
  getAll: async (params = {}) => {
    // params should be an object: { destination, category, minPrice, maxPrice, search, duration }
    const response = await api.get("/destinations/tours", { params });
    return response.data; // returns { success, data }
  },

  getById: async (id) => {
    const response = await api.get(`/destinations/tours/id/${id}`);
    return response.data; // This should be { success: true, data: tour }
  },

  create: async (tour) => {
    const response = await api.post('/destinations/tours', tour);
    return response.data;
  },

  update: async (id, tour) => {
    const response = await api.put(`/destinations/tours/${id}`, tour);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/destinations/tours/${id}`);
    return response.data;
  }
};

// Payments API
export const paymentsApi = {
  // Create a payment (usually for a booking/order)
  create: async (paymentData) => {
    const response = await api.post('/payments', paymentData);
    return response.data;
  },

  // Get all payments (admin or user-specific, depending on backend rules)
  getAll: async (filters = {}) => {
    const response = await api.get('/payments', { params: filters });
    return response.data;
  },

  // Get a single payment by ID
  getById: async (id) => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  },

  // Update payment (e.g., update status: pending → success)
  update: async (id, paymentData) => {
    const response = await api.put(`/payments/${id}`, paymentData);
    return response.data;
  },

  // Delete payment (usually only for admin/test purposes)
  delete: async (id) => {
    const response = await api.delete(`/payments/${id}`);
    return response.data;
  }
};

// Chapa Payments API
export const chapaPaymentsApi = {
  health: async () => {
    const response = await api.get("/payments/chapa/health");
    return response.data;
  },

  initialize: async (paymentData) => {
    const response = await api.post("/payments/chapa/initialize", paymentData);
    return response.data; // contains { url: checkoutUrl }
  },

  verify: async (tx_ref) => {
    const response = await api.get(`/payments/chapa/verify?tx_ref=${encodeURIComponent(tx_ref)}`);
    return response.data;
  }
};

// Bookings API
export const bookingsApi = {
  getMine: async () => {
    const response = await api.get('/bookings/mine');
    return response.data; // { success, data }
  },
  getByTxRef: async (tx_ref) => {
    const response = await api.get(`/bookings/by-tx`, { params: { tx_ref } });
    return response.data; // { success, data }
  },
  getDepartureById: async (id) => {
    const response = await api.get(`/bookings/departures/${id}`);
    return response.data; // { success, data: TourDeparture }
  },
  createBooking: async (bookingData) => {
    const response = await api.post('/bookings', bookingData);
    return response.data; // { success, data: newBooking }
  }
};

export const publicBookingsApi = {
  getByTxRef: async (tx_ref) => {
    const response = await api.get(`/bookings/public/by-tx`, { params: { tx_ref } });
    return response.data;
  },
};

export const adminToursApi = {
  // Get all tours with optional filters and pagination
  getAll: async (params = {}) => {
    // params can include: search, page, limit, destination, category, isActive, sortBy, sortOrder
    const response = await api.get('/admin/tours', { params });
    return response.data; // { success: true, data: [...], total: number }
  },

  // Get tour by ID
  getById: async (id) => {
    const response = await api.get(`/admin/tours/${id}`);
    return response.data; // { success: true, data: tour }
  },

  // Create a new tour
  create: async (tourData) => {
    const response = await api.post('/admin/tours', tourData);
    return response.data; // { success: true, data: newTour }
  },

  // Update existing tour
  update: async (id, tourData) => {
    const response = await api.put(`/admin/tours/${id}`, tourData);
    return response.data; // { success: true, data: updatedTour }
  },
  // Delete a tour
  delete: async (id) => {
    const response = await api.delete(`/admin/tours/${id}`);
    return response.data; // { success: true, message: 'Deleted successfully' }
  },

  // Optional: Toggle tour active status
  toggleStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/tours/${id}/status`, { isActive });
    return response.data;
  },

  // Optional: Export tours as CSV or JSON
  export: async () => {
    const response = await api.get('/admin/tours/export');
    return response.data;
  },
  // New featured destination methods
  getFeatured: async (limit = 6) => {
    const response = await api.get(`/admin/tours/featured?limit=${limit}`);
    return response.data;
  },

  toggleFeatured: async (id) => {
    const response = await api.patch(`/admin/tours/${id}/toggle-featured`);
    return response.data;
  },

  updateFeaturedOrder: async (tours) => {
    const response = await api.patch('/admin/tours/update-featured-order', { tours });
    return response.data;
  }
};

// api/api.js - Add these functions

// Tour Providers API
export const tourProvidersApi = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response = await api.get(`/tour-providers?${params.toString()}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/tour-providers/${id}`);
    return response.data;
  },

  create: async (providerData) => {
    const response = await api.post('/tour-providers', providerData);
    return response.data;
  },

  update: async (id, providerData) => {
    const response = await api.put(`/tour-providers/${id}`, providerData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/tour-providers/${id}`);
    return response.data;
  },

  updateStatus: async (id, isVerified) => {
    const response = await api.patch(`/tour-providers/${id}/status`, { isVerified });
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/tour-providers/stats');
    return response.data;
  }
};


// Admin Tour Providers API
export const adminTourProvidersApi = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response = await api.get(`/admin/tour-providers?${params.toString()}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/admin/tour-providers/${id}`);
    return response.data;
  },

  create: async (providerData) => {
    const response = await api.post('/admin/tour-providers/create', providerData);
    return response.data;
  },

  update: async (id, providerData) => {
    const response = await api.put(`/admin/tour-providers/${id}`, providerData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/tour-providers/${id}`);
    return response.data;
  },

  verify: async (id) => {
    const response = await api.patch(`/admin/tour-providers/${id}/verify`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/admin/tour-providers/stats');
    return response.data;
  },
  export: async () => {
    const response = await api.get('/admin/tour-providers/export');
    return response.data;
  }
};

/////////////////////////////////////////////////////////////////////////////////

// Dashboard API
export const dashboardApi = {
  getStats: async () => {
    const response = await api.get('/admin/dashboard/stats');
    return response.data;
  },

  getActivities: async (limit = 10) => {
    const response = await api.get(`/admin/dashboard/activities?limit=${limit}`);
    return response.data;
  }
};

// Admin Users API
export const adminUsersApi = {
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response = await api.get(`/admin/users?${params.toString()}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  create: async (user) => {
    const response = await api.post('/admin/users', user);
    return response.data;
  },

  updateRole: async (id, role) => {
    const response = await api.patch(`/admin/users/${id}/role`, { role });
    return response.data;
  },

  updateStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/users/${id}/status`, { isActive });
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  bulkUpdate: async (userIds, action, value) => {
    const response = await api.patch('/admin/users/bulk', { userIds, action, value });
    return response.data;
  },

  getStats: async () => {
    // Fallback to fetching from /admin/users since /admin/users/stats is not available
    // Request minimal data but include stats in the payload
    const response = await api.get('/admin/users?limit=1');
    const resData = response.data;
    if (!resData?.success) return resData;

    const s = resData?.data?.stats || {};
    // Map backend stats keys to the UI's expected shape
    return {
      success: true,
      data: {
        total: s.totalUsers || 0,
        active: s.activeUsers || 0,
        verified: s.verifiedUsers || 0,
        byRole: {
          admin: s.adminUsers || 0,
          user: s.regularUsers || 0,
        },
      },
    };
  }
};

// Analytics API
export const analyticsApi = {
  getDashboard: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });
    
    const response = await api.get(`/admin/analytics/dashboard?${queryParams}`);
    return response.data;
  },

  getBookingAnalytics: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });
    
    const response = await api.get(`/admin/analytics/bookings?${queryParams}`);
    return response.data;
  },
  searchDestinationByName: (name) => {
    return axios.get(`/api/destinations/search?name=${encodeURIComponent(name)}`);
  }
};

// Favorites API
export const favoritesApi = {
  add: async (destinationId) => {
    const response = await api.post('/auth/favorites', { destinationId });
    return response.data;
  },

  remove: async (destinationId) => {
    const response = await api.delete(`/auth/favorites/${destinationId}`);
    return response.data;
  },

  // Helper function to check if destination is in favorites
  isFavorite: (user, destinationId) => {
    return user?.preferences?.favoriteDestinations?.some(fav => 
      (typeof fav === 'string' ? fav : fav._id) === destinationId
    ) || false;
  },

  // Tour favorites
  addTour: async (tourId) => {
    const response = await api.post('/auth/favorites/tours', { tourId });
    return response.data;
  },

  removeTour: async (tourId) => {
    const response = await api.delete(`/auth/favorites/tours/${tourId}`);
    return response.data;
  },

  // Helper function to check if tour is in favorites
  isTourFavorite: (user, tourId) => {
    return user?.preferences?.favoriteTours?.some(fav => 
      (typeof fav === 'string' ? fav : fav._id) === tourId
    ) || false;
  }
};

export const culturalHeritageApi = {
  // ---------------- Public Routes ----------------
  getAll: async (params = {}) => {
    const response = await api.get("/cultural-heritage", { params });
    return response.data; 
  },

  getById: async (id) => {
    const response = await api.get(`/cultural-heritage/${id}`);
    return response.data;
  },

  getBySlug: async (slug) => {
    const response = await api.get(`/cultural-heritage/${slug}`);
    return response.data;
  },

  getRelated: async (slug, limit = 4) => {
    const response = await api.get(`/cultural-heritage/${slug}/related?limit=${limit}`);
    return response.data;
  },

  // ---------------- Admin Routes ----------------
  create: async (heritageData) => {
    const response = await api.post("/admin/cultural-heritage", heritageData, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    return response.data;
  },

  update: async (id, heritageData) => {
    const response = await api.put(`/admin/cultural-heritage/${id}`, heritageData, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/cultural-heritage/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    return response.data;
  },

  togglePublish: async (id) => {
    const response = await api.patch(`/admin/cultural-heritage/${id}/publish`, null, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    return response.data;
  },

  toggleFeatured: async (id) => {
    const response = await api.patch(`/admin/cultural-heritage/${id}/feature`, null, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    return response.data;
  },

  uploadImages: async (id, images) => {
    const formData = new FormData();
    images.forEach((image) => formData.append("images", image));

    const response = await api.post(`/admin/cultural-heritage/${id}/images`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    return response.data;
  },

  deleteImage: async (id, imageId) => {
    const response = await api.delete(`/admin/cultural-heritage/${id}/images/${imageId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    return response.data;
  },
};

// Packages API (Public)
export const packagesApi = {
  getByTour: async (tourId, filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response = await api.get(`/packages/by-tour/${tourId}?${params.toString()}`);
    return response.data;
  }
};

// Admin Packages API
export const adminPackagesApi = {
  getAllPackages: async (params = {}) => {
    const response = await api.get('/admin/packages', { params });
    return response.data;
  },
  getPackageById: async (id) => {
    const response = await api.get(`/admin/packages/${id}`);
    return response.data;
  },
  createPackage: async (packageData) => {
    const response = await api.post('/admin/packages', packageData);
    return response.data;
  },
  updatePackage: async (id, packageData) => {
    const response = await api.put(`/admin/packages/${id}`, packageData);
    return response.data;
  },
  deletePackage: async (id) => {
    const response = await api.delete(`/admin/packages/${id}`);
    return response.data;
  },
  getPackagesByProvider: async (providerId, params) => {
    const response = await api.get(`/admin/packages/by-provider/${providerId}`, { params });
    return response.data;
  }
};

// Tour Departures API (Public)
export const departuresApi = {
  getByPackage: async (packageId, filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response = await api.get(`/departures/package/${packageId}?${params.toString()}`);
    return response.data;
  },
  getByTour: async (tourId, filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    const response = await api.get(`/departures/tour/${tourId}?${params.toString()}`);
    return response.data;
  }
};

// Admin Tour Departures API
export const adminDeparturesApi = {
  getAll: async (params = {}) => {
    const response = await api.get('/admin/departures', { params });
    return response.data;
  },
  create: async (departureData) => {
    const response = await api.post('/admin/departures', departureData);
    return response.data;
  },
  update: async (id, departureData) => {
    const response = await api.put(`/admin/departures/${id}`, departureData);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/admin/departures/${id}`);
    return response.data;
  },
  generate: async (generationData) => {
    const response = await api.post('/admin/departures/generate', generationData);
    return response.data;
  }
};

// Provider-specific API
export const providerApi = {
  getMyPackagesWithBookings: async () => {
    const response = await api.get('/admin/provider/my-packages');
    return response.data;
  }
};

// Provider Side API (provider portal)
export const providerSideApi = {
  categories: {
    getAll: (params = {}) => api.get('/provider/categories', { params }).then((r) => r.data),
    create: (data) => api.post('/provider/categories', data).then((r) => r.data),
    update: (id, data) => api.put(`/provider/categories/${id}`, data).then((r) => r.data),
    delete: (id) => api.delete(`/provider/categories/${id}`).then((r) => r.data),
  },
  locations: {
    getAll: (params = {}) => api.get('/provider/locations', { params }).then((r) => r.data),
    create: (data) => api.post('/provider/locations', data).then((r) => r.data),
    update: (id, data) => api.put(`/provider/locations/${id}`, data).then((r) => r.data),
    delete: (id) => api.delete(`/provider/locations/${id}`).then((r) => r.data),
  },
  destinations: {
    getAll: (params = {}) => api.get('/provider/destinations', { params }).then((r) => r.data),
    getById: (id) => api.get(`/provider/destinations/${id}`).then((r) => r.data),
    create: (formData) => api.post('/provider/destinations', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
    update: (id, formData) => api.put(`/provider/destinations/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
    delete: (id) => api.delete(`/provider/destinations/${id}`).then((r) => r.data),
  },
  tours: {
    getAll: (params = {}) => api.get('/provider/tours', { params }).then((r) => r.data),
    getById: (id) => api.get(`/provider/tours/${id}`).then((r) => r.data),
    create: (formData) => api.post('/provider/tours', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
    update: (id, formData) => api.put(`/provider/tours/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data),
    delete: (id) => api.delete(`/provider/tours/${id}`).then((r) => r.data),
    toggleFeatured: (id) => api.patch(`/provider/tours/${id}/toggle-featured`).then((r) => r.data),
  },
  packages: {
    getAll: (params = {}) => api.get('/provider/packages', { params }).then((r) => r.data),
    getById: (id) => api.get(`/provider/packages/${id}`).then((r) => r.data),
    create: (data) => api.post('/provider/packages', data).then((r) => r.data),
    update: (id, data) => api.put(`/provider/packages/${id}`, data).then((r) => r.data),
    delete: (id) => api.delete(`/provider/packages/${id}`).then((r) => r.data),
  },
  testimonials: {
    getAll: (params = {}) => api.get('/provider/testimonials', { params }).then((r) => r.data),
    updateStatus: (id, { status }) => api.patch(`/provider/testimonials/${id}/status`, { status }).then((r) => r.data),
    toggleFeature: (id) => api.patch(`/provider/testimonials/${id}/feature`).then((r) => r.data),
  },
  stats: {
    get: () => api.get('/provider/stats').then((r) => r.data),
    profile: () => api.get('/provider/profile').then((r) => r.data),
  },
};


export const itineraryApi = {
  getUserItineraries: async (params = {}) => {
    const response = await api.get('/itineraries', { params });
    return response.data;
  },
  getItineraryById: async (id) => {
    const response = await api.get(`/itineraries/${id}`);
    return response.data;
  },
  createItinerary: async (data) => {
    const response = await api.post('/itineraries', data);
    return response.data;
  },
  updateItinerary: async (id, data) => {
    const response = await api.put(`/itineraries/${id}`, data);
    return response.data;
  },
  deleteItinerary: async (id) => {
    const response = await api.delete(`/itineraries/${id}`);
    return response.data;
  },
  generatePlan: async (id, isSmart = false) => {
    const url = `/itineraries/generate/${id}${isSmart ? '?smart=true' : ''}`;
    const response = await api.post(url);
    return response.data;
  },
  addDestination: async (id, destinationId) => {
    const response = await api.post(`/itineraries/${id}/destinations`, { destinationId });
    return response.data;
  },
  removeDestination: async (id, destinationId) => {
    const response = await api.delete(`/itineraries/${id}/destinations`, { data: { destinationId } });
    return response.data;
  },
  addActivity: async (itineraryId, dayNumber, activityData) => {
    const body = activityData.activityId ? { activityId: activityData.activityId } : { customActivity: activityData };
    const response = await api.post(`/itineraries/${itineraryId}/day/${dayNumber}/activity`, body);
    return response.data;
  },
  updateActivity: async (itineraryId, dayNumber, activityId, activityData) => {
    const response = await api.put(`/itineraries/${itineraryId}/day/${dayNumber}/activity/${activityId}`, activityData);
    return response.data;
  },
  removeActivity: async (itineraryId, dayNumber, activityId) => {
    const response = await api.delete(`/itineraries/${itineraryId}/day/${dayNumber}/activity/${activityId}`);
    return response.data;
  },
  addPackage: async (itineraryId, dayNumber, packageId) => {
    const response = await api.post(`/itineraries/${itineraryId}/day/${dayNumber}/package`, { packageId });
    return response.data;
  },
  removePackage: async (itineraryId, dayNumber, packageId) => {
    const response = await api.delete(`/itineraries/${itineraryId}/day/${dayNumber}/package/${packageId}`);
    return response.data;
  },
  getSuggestedActivities: async (destinationId) => {
    const response = await api.get(`/itineraries/activities/suggested/${destinationId}`);
    return response.data;
  },
  getAvailableTours: async () => {
    const response = await api.get('/itineraries/tours');
    return response.data;
  },
  shareItinerary: async (id) => {
    const response = await api.patch(`/itineraries/${id}/share`);
    return response.data;
  },
  searchDestinations: async (params) => {
    const response = await api.get('/destinations/search', { params });
    return response.data;
  },
};


export const reviewsApi = {
  getForTour: async (tourId) => {
    const response = await api.get(`/reviews/tour/${tourId}`);
    return response.data;
  },
  create: async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  },
  checkEligibility: async (tourId) => {
    const response = await api.get(`/reviews/eligibility/${tourId}`);
    return response.data;
  },
};

export const userTestimonialsApi = {
  // Public-facing but used by the user side
  getFeatured: () => api.get('/testimonials/featured'),

  // User
  create: (testimonialData) => api.post('/testimonials', testimonialData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

export const adminTestimonialsApi = {
  getAll: () => api.get('/testimonials'),
  getPendingCount: () => api.get('/testimonials/pending-count'),
  updateStatus: (id, { status, adminNotes }) => api.patch(`/testimonials/${id}/status`, { status, adminNotes }),
  toggleFeature: (id) => api.patch(`/testimonials/${id}/feature`),
  delete: (id) => api.delete(`/testimonials/${id}`),
};

export const aiApi = {
  /**
   * Sends a message to the Gemini AI chat backend.
   * @param {string} message - The user's message.
   * @param {Array<Object>} history - The conversation history.
   * @returns {Promise<{reply: string}>} The AI's reply.
   */
  sendChatMessage: async (message, history) => {
    const { data } = await api.post('/ai/chat', { message, history });
    return data;
  },
};


export default api;