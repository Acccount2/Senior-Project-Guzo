// Authentication context.
//
// The session model is a short lived access token kept in memory (see
// shared/api/tokenStore.js) combined with a rotating refresh token stored in an
// httpOnly cookie by the backend. Nothing is written to localStorage, so an
// injected script cannot read the credential. On start the provider asks the
// backend to exchange the refresh cookie for a new access token, which keeps
// the user signed in across reloads.

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import api from "../api/api";
import {
  setAccessToken,
  clearAccessToken,
  subscribeToUnauthorized,
} from "../api/tokenStore";
import { refreshAccessToken } from "../api/session";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasRestoredRef = useRef(false);

  // Applies an issued access token together with the matching user, and keeps
  // both the token store and component state in sync.
  const applySession = useCallback((accessToken, nextUser = null) => {
    setAccessToken(accessToken);
    setTokenState(accessToken || null);
    if (nextUser !== null) setUser(nextUser);
  }, []);

  // Forgets the session on the client without calling the backend.
  const clearSession = useCallback(() => {
    clearAccessToken();
    setTokenState(null);
    setUser(null);
  }, []);

  // Exchanges the refresh cookie for a fresh access token. Used on start up and
  // after an OAuth redirect.
  const restoreSession = useCallback(async () => {
    try {
      const { accessToken, user: userData } = await refreshAccessToken();
      applySession(accessToken, userData);
      return userData;
    } catch {
      clearSession();
      return null;
    }
  }, [applySession, clearSession]);

  // Rehydrate the session once when the app boots so a reload keeps the user in.
  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;

    (async () => {
      await restoreSession();
      setIsLoading(false);
    })();
  }, [restoreSession]);

  // Sign the user out of the UI when the refresh token can no longer be renewed
  // (expired, revoked, or reused). The interceptor already cleared the token.
  useEffect(
    () =>
      subscribeToUnauthorized(() => {
        clearSession();
        toast.error("Your session expired. Please sign in again.");
      }),
    [clearSession]
  );

  // Authenticate with email and password and start a session.
  const login = async (email, password, rememberMe = false) => {
    try {
      const response = await api.post("/auth/login", { email, password, rememberMe });
      const { user: userData, accessToken, redirectTo } = response.data.data;

      applySession(accessToken, userData);
      toast.success("Welcome back!");

      return { user: userData, token: accessToken, redirectTo };
    } catch (error) {
      const message = error.response?.data?.message || "Login failed";
      toast.error(message);
      throw error;
    }
  };

  // Starts registration by storing the details against a temporary account and
  // requesting a verification code.
  const register = async (userData) => {
    try {
      const response = await api.post("/auth/register-temp", userData);
      return { tempUserId: response.data.tempUserId };
    } catch (error) {
      const message = error.response?.data?.message || "Registration failed";
      toast.error(message);
      throw error;
    }
  };

  // Completes registration by checking the emailed code, which signs the user in.
  const verifyCode = async (payload) => {
    try {
      const response = await api.post("/auth/verify-code", payload);
      const { user: userData, accessToken, redirectTo } = response.data.data;

      applySession(accessToken, userData);
      toast.success("Welcome to Guzo!");

      return { user: userData, redirectTo };
    } catch (error) {
      const message = error.response?.data?.message || "Verification failed";
      toast.error(message);
      throw error;
    }
  };

  // Ends the session on the server and clears it locally.
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Logout is best effort; the client session is cleared regardless.
    }
    clearSession();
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

  // Reload the profile of the signed in user.
  const refreshUser = async () => {
    try {
      const response = await api.get("/auth/profile");
      setUser(response.data.data);
    } catch {
      // A failed refresh leaves the current user in place; the interceptor
      // handles invalid sessions.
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
      await refreshUser();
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
    isLoading,
    login,
    register,
    verifyCode,
    logout,
    updateProfile,
    changePassword,
    refreshUser,
    addToFavorites,
    removeFromFavorites,
    addTourToFavorites,
    removeTourFromFavorites,
    restoreSession,
    clearSession,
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
