import { useState } from "react";
import {
  Alert, Badge, Box, Button, CircularProgress, Divider,
  Pagination, Stack, Tooltip, Typography,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import RefreshIcon from "@mui/icons-material/Refresh";
import DoneAllIcon from "@mui/icons-material/DoneAll";

import { NotificationCard } from "../components/NotificationCard";
import { NotificationFilter } from "../components/NotificationFilter";
import { useAllNotifications } from "../hooks/useAllNotifications";
import { useReadStatus } from "../hooks/useReadStatus";
import { logger } from "../../../logging-middleware/logger.js";

const PAGE_SIZE = 10;

export function AllNotificationsPage() {
  const [filter, setFilter] = useState(null);
  const [page, setPage] = useState(1);
  const { isRead, markRead, markAllRead } = useReadStatus();

  const { notifications, loading, error, totalCount, refresh } = useAllNotifications({
    page,
    limit: PAGE_SIZE,
    notification_type: filter,
  });

  const unreadCount = notifications.filter((n) => !isRead(n.ID)).length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleFilterChange = (newFilter) => {
    logger.info("AllNotificationsPage", "Filter changed", { newFilter });
    setFilter(newFilter);
    setPage(1);
  };

  const handlePageChange = (_, newPage) => {
    logger.info("AllNotificationsPage", "Page changed", { newPage });
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMarkAllRead = () => {
    markAllRead(notifications);
  };

  logger.debug("AllNotificationsPage", "Render", { page, filter, count: notifications.length });

  return (
    <Box sx={{ maxWidth: 760, mx: "auto", px: { xs: 1.5, sm: 2 }, py: 4 }}>
      {/* Header */}
      <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }}
        justifyContent="space-between" spacing={1} mb={3}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Badge badgeContent={unreadCount} color="error" max={99}>
            <NotificationsIcon sx={{ fontSize: 30, color: "primary.main" }} />
          </Badge>
          <Box>
            <Typography variant="h5" fontWeight={700}>All Notifications</Typography>
            <Typography variant="caption" color="text.secondary">
              {totalCount > 0 ? `${totalCount} notifications` : "No notifications"}
              {filter ? ` · filtered by ${filter}` : ""}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Mark all as read">
            <Button size="small" startIcon={<DoneAllIcon />} onClick={handleMarkAllRead}
              disabled={unreadCount === 0} variant="outlined">
              Mark all read
            </Button>
          </Tooltip>
          <Tooltip title="Refresh">
            <Button size="small" startIcon={<RefreshIcon />} onClick={refresh}
              disabled={loading} variant="outlined">
              Refresh
            </Button>
          </Tooltip>
        </Stack>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* Filter */}
      <Box mb={3}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
      </Box>

      {/* Loading */}
      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {/* Error */}
      {!loading && error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load notifications: {error}
        </Alert>
      )}

      {/* Empty */}
      {!loading && !error && notifications.length === 0 && (
        <Alert severity="info">
          No notifications found{filter ? ` for type "${filter}"` : ""}.
        </Alert>
      )}

      {/* List */}
      {!loading && !error && notifications.length > 0 && (
        <Stack spacing={1.5}>
          {notifications.map((n) => (
            <NotificationCard
              key={n.ID}
              notification={n}
              isRead={isRead(n.ID)}
              onRead={() => markRead(n.ID)}
            />
          ))}
        </Stack>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination count={totalPages} page={page} onChange={handlePageChange}
            color="primary" shape="rounded" siblingCount={1} />
        </Box>
      )}
    </Box>
  );
}
