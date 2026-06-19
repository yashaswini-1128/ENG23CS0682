import { useState, useEffect, useCallback } from "react";
import { fetchNotifications } from "../api/notifications";
import { getTopPriorityNotifications } from "../utils/priority";
import { logger } from "../../../logging-middleware/logger.js";

const POLL_INTERVAL_MS = 30_000;

/**
 * useNotifications — fetches ALL notifications and returns top-N by priority.
 * Used for the Priority Inbox page.
 */
export function useNotifications(filterType = null, topN = 10) {
  const [allNotifications, setAllNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    logger.info("useNotifications", "Loading all notifications for priority scoring");
    setError(null);
    try {
      // Fetch all pages (API max limit = 10) to score across all notifications
      let allItems = [];
      let page = 1;
      while (true) {
        const data = await fetchNotifications({ page, limit: 10 });
        const items = data.notifications ?? [];
        allItems = [...allItems, ...items];
        // Stop if we got fewer than 10 (last page) or no more items
        if (items.length < 10) break;
        page++;
        if (page > 20) break; // safety cap at 200 notifications
      }
      setAllNotifications(allItems);
      logger.info("useNotifications", "Loaded all pages", { total: allItems.length, pages: page });
    } catch (err) {
      logger.error("useNotifications", "Error loading", { error: err.message });
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  // Polling for new notifications
  useEffect(() => {
    const interval = setInterval(() => {
      logger.debug("useNotifications", "Polling for new notifications");
      load();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [load]);

  const filtered = filterType
    ? allNotifications.filter((n) => n.Type === filterType)
    : allNotifications;

  const notifications = getTopPriorityNotifications(filtered, topN);

  return { notifications, totalCount: allNotifications.length, loading, error, refresh: load };
}
