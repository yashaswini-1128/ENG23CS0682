import { useState, useCallback } from "react";
import { logger } from "../../../logging-middleware/logger.js";

const STORAGE_KEY = "campus_read_notifications";

function getReadSet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadSet(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
}

/**
 * useReadStatus — tracks which notification IDs have been read.
 * Persisted in localStorage so state survives page refreshes.
 */
export function useReadStatus() {
  const [readIds, setReadIds] = useState(() => getReadSet());

  const markRead = useCallback((id) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      saveReadSet(next);
      logger.info("useReadStatus", "Marked notification as read", { id });
      return next;
    });
  }, []);

  const markAllRead = useCallback((notifications) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      notifications.forEach((n) => n.ID && next.add(n.ID));
      saveReadSet(next);
      logger.info("useReadStatus", "Marked all notifications as read", {
        count: notifications.length,
      });
      return next;
    });
  }, []);

  const isRead = useCallback((id) => readIds.has(id), [readIds]);

  return { isRead, markRead, markAllRead, readIds };
}
