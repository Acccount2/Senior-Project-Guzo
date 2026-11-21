// In-memory store for the short lived access token.
//
// The access token is intentionally never written to localStorage or
// sessionStorage so it cannot be read by injected scripts. The long lived
// refresh token is held in an httpOnly cookie that only the backend can read.
//
// This module is the single source of truth for reading and writing the access
// token and for notifying the app when the session can no longer be renewed.

let accessToken = null;

const unauthorizedListeners = new Set();

// Returns the current access token or null when there is no session.
export const getAccessToken = () => accessToken;

// Stores a newly issued access token.
export const setAccessToken = (token) => {
  accessToken = token || null;
};

// Forgets the access token when the session ends.
export const clearAccessToken = () => {
  accessToken = null;
};

// Registers a callback that runs when refresh fails and the user must sign in
// again. Returns an unsubscribe function so effects can clean up.
export const subscribeToUnauthorized = (listener) => {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
};

// Notifies every subscriber that the session is no longer valid.
export const notifyUnauthorized = () => {
  unauthorizedListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // A failing listener must not stop the remaining listeners from running.
    }
  });
};
