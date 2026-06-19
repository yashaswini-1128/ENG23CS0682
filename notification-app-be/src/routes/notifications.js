import { Router } from "express";
import { fetchAllNotifications } from "../services/notificationsService.js";
import { getTopPriorityNotifications } from "../utils/priority.js";
import { logger } from "../middleware/logger.js";

export const notificationsRouter = Router();

/**
 * GET /notifications
 *
 * Returns the top N priority unread notifications.
 *
 * Query params:
 *   n    - number of top notifications to return (default: 10, max: 100)
 *
 * Response 200:
 * {
 *   "topNotifications": [...],
 *   "count": 10,
 *   "totalFetched": 42
 * }
 */
notificationsRouter.get("/", async (req, res) => {
  const n = Math.min(parseInt(req.query.n) || 10, 100);

  logger.info("notificationsRoute", "GET /notifications called", { n });

  try {
    const allNotifications = await fetchAllNotifications();

    const topNotifications = getTopPriorityNotifications(allNotifications, n);

    logger.info("notificationsRoute", "Returning top priority notifications", {
      requested: n,
      returned: topNotifications.length,
      totalFetched: allNotifications.length,
    });

    return res.status(200).json({
      topNotifications,
      count: topNotifications.length,
      totalFetched: allNotifications.length,
    });
  } catch (err) {
    logger.error("notificationsRoute", "Error handling GET /notifications", {
      error: err.message,
    });

    if (err.message.includes("AUTH_TOKEN")) {
      return res.status(500).json({ error: "Server misconfiguration: AUTH_TOKEN not set." });
    }

    if (err.message.includes("External API error 401")) {
      return res.status(401).json({ error: "Unauthorized: invalid or expired auth token." });
    }

    return res.status(500).json({ error: "Failed to fetch notifications.", detail: err.message });
  }
});
