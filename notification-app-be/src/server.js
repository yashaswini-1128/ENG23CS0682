import "dotenv/config";
import express from "express";
import cors from "cors";
import { requestLogger, logger } from "./middleware/logger.js";
import { notificationsRouter } from "./routes/notifications.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Routes
app.use("/notifications", notificationsRouter);

// Health check
app.get("/health", (req, res) => {
  logger.info("health", "Health check OK");
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  logger.warn("server", "Route not found", { path: req.originalUrl });
  res.status(404).json({ error: "Route not found" });
});

// Start server
app.listen(PORT, () => {
  logger.info("server", `Campus Notifications Backend running`, { port: PORT });
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`   GET http://localhost:${PORT}/notifications        → top 10 priority`);
  console.log(`   GET http://localhost:${PORT}/notifications?n=15   → top 15 priority`);
  console.log(`   GET http://localhost:${PORT}/health               → health check\n`);
});
