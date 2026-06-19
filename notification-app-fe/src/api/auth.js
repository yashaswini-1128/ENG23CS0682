import { logger } from "../../../logging-middleware/logger.js";

// Use Vite proxy path — Vite proxies /evaluation-service/* → https://4.224.186.213/*
// This avoids CORS and SSL cert issues in the browser
const API_BASE = "/evaluation-service";

const CREDENTIALS = {
  email: "yashaswini11092005@gmail.com",
  name: "yashaswini gowda m",
  rollNo: "eng23cs0682",
  accessCode: "BgWZSW",
  clientID: "a11b45f8-11da-4133-840a-1d57f726db4f",
  clientSecret: "SwqxxWbbaAjJNVHt",
};

let cachedToken = null;
let tokenExpiresAt = 0;

/**
 * Get a valid Bearer token, auto-refreshing when expired.
 */
export async function getToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && tokenExpiresAt > now + 60) {
    logger.debug("authService", "Using cached token", { expiresIn: tokenExpiresAt - now });
    return cachedToken;
  }

  logger.info("authService", "Fetching new auth token");

  const res = await fetch(`${API_BASE}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(CREDENTIALS),
  });

  if (!res.ok) {
    const err = await res.text();
    logger.error("authService", "Failed to get auth token", { status: res.status, err });
    throw new Error(`Auth failed: ${res.status}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiresAt = data.expires_in ?? now + 900;

  logger.info("authService", "Token obtained successfully", {
    expiresAt: new Date(tokenExpiresAt * 1000).toISOString(),
  });

  return cachedToken;
}

export { API_BASE };
