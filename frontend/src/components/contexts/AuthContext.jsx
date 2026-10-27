import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../../api/api"; // Import the configured axios instance
import toast from "react-hot-toast";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isLoading, setIsLoading] = useState(true);

  // Set axios authorization header
  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // Load user on app start (be tolerant to transient errors)
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const response = await api.get("/auth/profile");
          setUser(response.data.data);
        } catch (error) {
          const status = error?.response?.status;
          if (status === 401) {
            // Only clear token on actual unauthorized
            localStorage.removeItem("token");
            setToken(null);
            setUser(null);
          } else {
            // Keep token on network/server/CORS hiccups and log for diagnostics
            console.error("Profile load failed (keeping token):", error?.response?.data || error?.message);
          }
        }
      }
      setIsLoading(false);
    };

    loadUser();
  }, [token]);

  // In your AuthContext

  // In AuthContext.jsx - update the login function
const login = async (email, password, preFetchedData = null) => {
  try {
    let responseData;
    if (preFetchedData) {
      // This path is used for post-registration login
      responseData = { success: true, data: preFetchedData };
    } else {
      // This is the standard login path
      const response = await api.post("/auth/login", { email, password });
      responseData = response.data;
    }
    const { user: userData, token: userToken } = responseData.data;

    // Immediately update state
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('token', userToken);

    toast.success("Welcome back!");
    
    // Return the user data directly so LoginForm can use it immediately
    return {
      user: userData,
      token: userToken,
      redirectTo: responseData.data.redirectTo,
      fullResponse: responseData
    };
  } catch (error) {
    const message = error.response?.data?.message || "Login failed";
    toast.error(message);
    throw error;
  }
};

  const register = async (userData) => {
    try {
      const response = await api.post("/auth/register", userData);
      const { user: newUser, token: userToken } = response.data.data;

      setUser(newUser);
      setToken(userToken);
      localStorage.setItem("token", userToken);

      toast.success("Welcome to Explore Ethiopia!");
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed";
      toast.error(message);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
  };

  const updateProfile = async (userData) => {
    try {
      const response = await api.put("/auth/profile", userData);
      setUser(response.data.data);
      toast.success("Profile updated successfully");
    } catch (error) {
      const message = error.response?.data?.message || "Profile update failed";
      toast.error(message);
      throw error;
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await api.put("/auth/change-password", { currentPassword, newPassword });
      toast.success("Password changed successfully");
    } catch (error) {
      const message = error.response?.data?.message || "Password change failed";
      toast.error(message);
      throw error;
    }
  };

  // Refresh user profile data
  const refreshUser = async () => {
    if (!token) return;
    try {
      const response = await api.get("/auth/profile");
      setUser(response.data.data);
    } catch (error) {
      console.error('Error refreshing user profile:', error);
    }
  };

  // Add destination to favorites
  const addToFavorites = async (destinationId) => {
    try {
      // Optimistic update
      setUser((prev) => {
        if (!prev) return prev;
        const prefs = prev.preferences || {};
        const dests = prefs.favoriteDestinations || [];
        const exists = dests.some((id) => (typeof id === 'string' ? id : id?._id) === destinationId);
        if (exists) return prev;
        return {
          ...prev,
          preferences: {
            ...prefs,
            favoriteDestinations: [...dests, destinationId],
          },
        };
      });
      await api.post("/auth/favorites", { destinationId });
      await refreshUser(); // Refresh user data to update favorites
      toast.success("Added to favorites");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to add to favorites";
      toast.error(message);
      throw error;
    }
  };

  // Remove destination from favorites
  const removeFromFavorites = async (destinationId) => {
    try {
      // Optimistic update
      setUser((prev) => {
        if (!prev) return prev;
        const prefs = prev.preferences || {};
        const dests = (prefs.favoriteDestinations || []).filter((id) => (typeof id === 'string' ? id : id?._id) !== destinationId);
        return {
          ...prev,
          preferences: { ...prefs, favoriteDestinations: dests },
        };
      });
      await api.delete(`/auth/favorites/${destinationId}`);
      await refreshUser(); 
      toast.success("Removed from favorites");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to remove from favorites";
      toast.error(message);
      throw error;
    }
  };

  // Add tour to favorites
  const addTourToFavorites = async (tourId) => {
    try {
      // Optimistic update
      setUser((prev) => {
        if (!prev) return prev;
        const prefs = prev.preferences || {};
        const tours = prefs.favoriteTours || [];
        const exists = tours.some((id) => (typeof id === 'string' ? id : id?._id) === tourId);
        if (exists) return prev;
        return {
          ...prev,
          preferences: {
            ...prefs,
            favoriteTours: [...tours, tourId],
          },
        };
      });
      await api.post("/auth/favorites/tours", { tourId });
      await refreshUser();
      toast.success("Tour added to favorites");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to add tour to favorites";
      toast.error(message);
      throw error;
    }
  };

  // Remove tour from favorites
  const removeTourFromFavorites = async (tourId) => {
    try {
      // Optimistic update
      setUser((prev) => {
        if (!prev) return prev;
        const prefs = prev.preferences || {};
        const tours = (prefs.favoriteTours || []).filter((id) => (typeof id === 'string' ? id : id?._id) !== tourId);
        return {
          ...prev,
          preferences: { ...prefs, favoriteTours: tours },
        };
      });
      await api.delete(`/auth/favorites/tours/${tourId}`);
      await refreshUser(); 
      toast.success("Tour removed from favorites");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to remove tour from favorites";
      toast.error(message);
      throw error;
    }
  };

  const value = {
    user,
    token,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshUser,
    addToFavorites,
    removeFromFavorites,
    addTourToFavorites,
    removeTourFromFavorites,
    isLoading,
    // Accept an OAuth token (e.g., from Google) and update auth state immediately
    authenticateWithToken: async (newToken) => {
      if (!newToken) return;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      // Optionally prefetch user to avoid flicker
      try {
        const response = await api.get('/auth/profile');
        setUser(response.data.data);
      } catch (e) {
        // If this fails, AuthProvider will still retry on token change
        console.error('Failed to prefetch user after OAuth token set', e);
      }
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};