import { useState, useEffect, useCallback } from "react";
import { fetchNotifications } from "../api/notifications";
import { logger } from "../../../logging-middleware/logger.js";

/**
 * useAllNotifications — fetches paginated, filtered notifications from the API.
 * Supports limit, page, notification_type query params.
 */
export function useAllNotifications({ page = 1, limit = 10, notification_type = null } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  const load = useCallback(async () => {
    logger.info("useAllNotifications", "Loading notifications", { page, limit, notification_type });
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit };
      if (notification_type) params.notification_type = notification_type;
      const data = await fetchNotifications(params);
      const items = data.notifications ?? [];
      setNotifications(items);
      // API may return total count; fall back to array length
      setTotalCount(data.total ?? data.totalCount ?? items.length);
      logger.info("useAllNotifications", "Loaded", { count: items.length });
    } catch (err) {
      logger.error("useAllNotifications", "Error loading", { error: err.message });
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, limit, notification_type]);

  useEffect(() => { load(); }, [load]);

  return { notifications, loading, error, totalCount, refresh: load };
}
