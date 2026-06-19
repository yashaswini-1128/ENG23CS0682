import { getToken, API_BASE } from "./auth.js";
import { logger } from "../../../logging-middleware/logger.js";

/**
 * Fetch notifications from the API (via Vite proxy) with query param support.
 * @param {Object} params - { page, limit, notification_type }
 */
export async function fetchNotifications(params = {}) {
  const token = await getToken();

  // Build query string manually (avoid new URL() which needs absolute URL)
  const queryParts = [];
  if (params.page)              queryParts.push(`page=${params.page}`);
  if (params.limit)             queryParts.push(`limit=${params.limit}`);
  if (params.notification_type) queryParts.push(`notification_type=${encodeURIComponent(params.notification_type)}`);

  const qs = queryParts.length ? `?${queryParts.join("&")}` : "";
  const url = `${API_BASE}/notifications${qs}`;

  logger.info("fetchNotifications", "Fetching notifications", { url, params });

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const err = await res.text();
    logger.error("fetchNotifications", "API error", { status: res.status, err });
    throw new Error(`API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  logger.info("fetchNotifications", "Fetched successfully", {
    count: data.notifications?.length,
  });
  return data;
}
