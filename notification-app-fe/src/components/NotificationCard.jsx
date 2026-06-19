import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import WorkIcon from "@mui/icons-material/Work";
import SchoolIcon from "@mui/icons-material/School";
import EventIcon from "@mui/icons-material/Event";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import { logger } from "../../../logging-middleware/logger.js";

const TYPE_CONFIG = {
  Placement: {
    color: "success",
    icon: <WorkIcon fontSize="small" />,
    bgColor: "#f1f8e9",
    bgReadColor: "#fafafa",
    borderColor: "#388e3c",
  },
  Result: {
    color: "warning",
    icon: <SchoolIcon fontSize="small" />,
    bgColor: "#fff8e1",
    bgReadColor: "#fafafa",
    borderColor: "#f57c00",
  },
  Event: {
    color: "info",
    icon: <EventIcon fontSize="small" />,
    bgColor: "#e3f2fd",
    bgReadColor: "#fafafa",
    borderColor: "#1976d2",
  },
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

/**
 * NotificationCard — displays a single notification.
 * Shows read/unread indicator and calls onRead when clicked.
 */
export function NotificationCard({ notification, rank, isRead = false, onRead }) {
  const config = TYPE_CONFIG[notification.Type] ?? {
    color: "default", icon: null,
    bgColor: "#f5f5f5", bgReadColor: "#fafafa", borderColor: "#9e9e9e",
  };

  const handleClick = () => {
    if (!isRead && onRead) {
      logger.info("NotificationCard", "Notification read", { id: notification.ID });
      onRead();
    }
  };

  return (
    <Paper
      elevation={isRead ? 1 : 3}
      onClick={handleClick}
      sx={{
        p: 2,
        borderLeft: `4px solid ${config.borderColor}`,
        backgroundColor: isRead ? config.bgReadColor : config.bgColor,
        cursor: isRead ? "default" : "pointer",
        opacity: isRead ? 0.8 : 1,
        transition: "all 0.2s ease",
        "&:hover": { boxShadow: 4 },
      }}
    >
      <Stack direction="row" alignItems="flex-start" spacing={1.5}>
        {/* Rank badge */}
        {rank !== undefined && (
          <Box sx={{
            minWidth: 28, height: 28, borderRadius: "50%",
            backgroundColor: config.borderColor, color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 700, flexShrink: 0,
          }}>
            {rank}
          </Box>
        )}

        <Box sx={{ flex: 1 }}>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" mb={0.5}>
            <Chip icon={config.icon} label={notification.Type}
              color={config.color} size="small" sx={{ fontWeight: 600 }} />

            {/* Unread dot */}
            {!isRead && (
              <FiberManualRecordIcon sx={{ fontSize: 10, color: "error.main" }} />
            )}
            {isRead && (
              <Typography variant="caption" color="text.disabled">Read</Typography>
            )}
          </Stack>

          <Typography variant="body1" fontWeight={isRead ? 400 : 600} mt={0.5}>
            {notification.Message}
          </Typography>

          {notification.Timestamp && (
            <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
              {formatDate(notification.Timestamp)}
            </Typography>
          )}

          {notification.ID && (
            <Typography variant="caption" color="text.disabled" display="block">
              ID: {notification.ID}
            </Typography>
          )}
        </Box>
      </Stack>
    </Paper>
  );
}
