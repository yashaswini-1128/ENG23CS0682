import fetch from "node-fetch";
import https from "https";
import { logger } from "../middleware/logger.js";

const API_BASE = process.env.NOTIFICATION_API_BASE || "https://4.224.186.213/evaluation-service";
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;

// Allow self-signed certificates (evaluation service uses self-signed TLS)
const httpsAgent = new https.Agent({ rejectUnauthorized: false });

// In-memory token cache
let cachedToken = null;
let tokenExpiresAt = 0; // unix seconds

/**
 * Get a fresh Bearer token from the auth API.
 * Token is cached in memory and only refreshed when expired (with 60s buffer).
 */
async function getToken() {
  const now = Math.floor(Date.now() / 1000);

  if (cachedToken && tokenExpiresAt > now + 60) {
    logger.debug("authService", "Using cached token", { expiresIn: tokenExpiresAt - now });
    return cachedToken;
  }

  logger.info("authService", "Fetching new auth token", { url: `${API_BASE}/auth/token` });

  const response = await fetch(`${API_BASE}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.EMAIL || "yashaswini11092005@gmail.com",
      name: process.env.NAME || "yashaswini gowda m",
      rollNo: process.env.ROLL_NO || "eng23cs0682",
      accessCode: process.env.ACCESS_CODE || "BgWZSW",
      clientID: CLIENT_ID,
      clientSecret: CLIENT_SECRET,
    }),
    agent: httpsAgent,
  });

  if (!response.ok) {
    const body = await response.text();
    logger.error("authService", "Failed to get auth token", { status: response.status, body });
    throw new Error(`Auth failed ${response.status}: ${body}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  // expires_in is an absolute unix timestamp in this API
  tokenExpiresAt = data.expires_in ?? (now + 900);

  logger.info("authService", "New token obtained successfully", {
    expiresAt: new Date(tokenExpiresAt * 1000).toISOString(),
  });

  return cachedToken;
}

/**
 * Fetch all notifications from the external protected API.
 * Auto-handles token refresh when token is expired.
 * @returns {Promise<Array>} Array of raw notification objects
 */
export async function fetchAllNotifications() {
  const url = `${API_BASE}/notifications`;
  logger.info("notificationsService", "Calling external notification API", { url });

  const token = await getToken();

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    agent: httpsAgent,
  });

  if (!response.ok) {
    const body = await response.text();
    logger.error("notificationsService", "External API returned error", {
      status: response.status,
      body,
    });
    throw new Error(`External API error ${response.status}: ${body}`);
  }

  const data = await response.json();
  const notifications = data.notifications ?? [];

  logger.info("notificationsService", "Notifications fetched successfully", {
    count: notifications.length,
  });

  return notifications;
}
