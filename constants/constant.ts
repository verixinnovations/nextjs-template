/**
 * Single source of truth for app-wide literals.
 *
 * Change `APP_NAME` here and it propagates to the logo, the document title,
 * and the socket handshake — nothing else in the codebase hardcodes a name.
 */
export const APP_CONSTANTS = {
  APP_NAME: 'Web App',
  VERSION: '1.0.0',
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
} as const;

/** First letter of the app name, for the logo mark. */
export const APP_INITIAL = APP_CONSTANTS.APP_NAME.charAt(0).toUpperCase();
