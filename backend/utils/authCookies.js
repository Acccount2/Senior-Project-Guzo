// Helpers that manage the httpOnly refresh token cookie. Centralizing the
// options keeps the cookie flags consistent across every authentication endpoint.

const isProduction = process.env.NODE_ENV === 'production';

export const REFRESH_COOKIE_NAME = 'guzo_refresh';

// Path scopes the cookie to the auth routes so it is not sent with other calls.
const baseCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/api/auth',
};

// Writes the refresh token cookie with an explicit lifetime.
export const setRefreshCookie = (res, token, maxAgeMs) => {
  res.cookie(REFRESH_COOKIE_NAME, token, { ...baseCookieOptions, maxAge: maxAgeMs });
};

// Clears the refresh token cookie on logout.
export const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, baseCookieOptions);
};
