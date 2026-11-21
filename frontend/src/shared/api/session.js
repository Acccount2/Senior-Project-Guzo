// Session refresh helper.
//
// The backend rotates the refresh token on every refresh call, so two refresh
// requests running at the same time would consume the token twice and be
// treated as theft. This module exposes a single-flight refresh so the boot time
// restore and the axios interceptor always share one in-flight request.

import axios from "axios";
import { setAccessToken } from "./tokenStore";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

let refreshPromise = null;

// Exchanges the httpOnly refresh cookie for a new access token. Concurrent
// callers receive the same promise. Resolves with the access token and user, and
// rejects when the session can no longer be renewed.
export const refreshAccessToken = () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = axios
    .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })
    .then((response) => {
      const { accessToken, user } = response.data.data;
      setAccessToken(accessToken);
      return { accessToken, user };
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};
