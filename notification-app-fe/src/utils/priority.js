/**
 * Priority Scoring Utility for Campus Notifications
 *
 * Priority is determined by a combination of:
 *   1. Notification Type Weight: Placement (3) > Result (2) > Event (1)
 *   2. Recency: More recent notifications rank higher within the same weight tier
 *
 * Combined Score Formula:
 *   score = typeWeight * 1e12 + createdAtMs
 *
 * Using typeWeight * 1e12 ensures type priority always dominates recency.
 * This means all Placement notifications always rank above any Result/Event notification.
 * Within the same type, the most recent one wins.
 */

export const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const TOP_N = 10;

/**
 * Score a single notification.
 * @param {Object} notification
 * @returns {number} priority score (higher = more important)
 */
export function scoreNotification(notification) {
  const typeWeight = TYPE_WEIGHTS[notification.Type] ?? 0;
  // CreatedAt could be an ISO string or a unix ms timestamp
  const timestamp = notification.CreatedAt
    ? new Date(notification.CreatedAt).getTime()
    : 0;
  return typeWeight * 1e12 + timestamp;
}

/**
 * Get the top N priority unread notifications from a list.
 * Efficiently maintains a sorted top-N using sort + slice (suitable for reasonable N).
 * For very large streams a min-heap of size N would be O(M log N) instead of O(M log M).
 *
 * @param {Array} notifications - All fetched notifications
 * @param {number} n - Number of top notifications to return (default 10)
 * @returns {Array} Top N notifications sorted by priority descending
 */
export function getTopPriorityNotifications(notifications, n = TOP_N) {
  // Filter unread (if IsRead field present; otherwise treat all as unread)
  const unread = notifications.filter((notif) => !notif.IsRead);

  // Score and sort descending
  const scored = unread.map((notif) => ({
    ...notif,
    _score: scoreNotification(notif),
  }));

  scored.sort((a, b) => b._score - a._score);

  return scored.slice(0, n);
}
