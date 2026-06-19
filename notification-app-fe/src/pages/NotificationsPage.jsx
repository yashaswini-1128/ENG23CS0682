import { useState } from "react";
import {
  Alert, Badge, Box, Button, CircularProgress, Divider,
  Slider, Stack, Tooltip, Typography,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import RefreshIcon from "@mui/icons-material/Refresh";

import { NotificationCard } from "../components/NotificationCard";
import { NotificationFilter } from "../components/NotificationFilter";
import { useNotifications } from "../hooks/useNotifications";
import { useReadStatus } from "../hooks/useReadStatus";
import { logger } from "../../../logging-middleware/logger.js";

export function NotificationsPage() {
  const [filter, setFilter] = useState(null);
  const [topN, setTopN] = useState(10);
  const { isRead, markRead } = useReadStatus();

  const { notifications, totalCount, loading, error, refresh } = useNotifications(filter, topN);

  const unreadCount = notifications.filter((n) => !isRead(n.ID)).length;

  const handleFilterChange = (newFilter) => {
    logger.info("PriorityPage", "Filter changed", { newFilter });
    setFilter(newFilter);
  };

  logger.debug("PriorityPage", "Render", { filter, topN, count: notifications.length });

  return (
    <Box sx={{ maxWidth: 760, mx: "auto", px: { xs: 1.5, sm: 2 }, py: 4 }}>
      {/* Header */}
      <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }}
        justifyContent="space-between" spacing={1} mb={3}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Badge badgeContent={unreadCount} color="error" max={99}>
            <StarIcon sx={{ fontSize: 30, color: "warning.main" }} />
          </Badge>
          <Box>
            <Typography variant="h5" fontWeight={700}>Priority Inbox</Typography>
            <Typography variant="caption" color="text.secondary">
              Top {topN} most important notifications · {totalCount} total fetched
            </Typography>
          </Box>
        </Stack>
        <Tooltip title="Refresh">
          <Button size="small" startIcon={<RefreshIcon />} onClick={refresh}
            disabled={loading} variant="outlined">
            Refresh
          </Button>
        </Tooltip>
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* Top-N slider */}
      <Box mb={3} px={1}>
        <Typography variant="body2" fontWeight={600} gutterBottom>
          Show top N: <strong>{topN}</strong>
        </Typography>
        <Slider
          value={topN}
          min={5} max={20} step={5}
          marks={[{ value: 5, label: "5" }, { value: 10, label: "10" },
                  { value: 15, label: "15" }, { value: 20, label: "20" }]}
          onChange={(_, v) => { logger.info("PriorityPage", "TopN changed", { v }); setTopN(v); }}
          sx={{ maxWidth: 300 }}
        />
      </Box>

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
        <Alert severity="error">Failed to load notifications: {error}</Alert>
      )}

      {/* Empty */}
      {!loading && !error && notifications.length === 0 && (
        <Alert severity="info">
          No priority notifications{filter ? ` for type "${filter}"` : ""}.
        </Alert>
      )}

      {/* List */}
      {!loading && !error && notifications.length > 0 && (
        <Stack spacing={1.5}>
          {notifications.map((n, idx) => (
            <NotificationCard
              key={n.ID}
              notification={n}
              rank={idx + 1}
              isRead={isRead(n.ID)}
              onRead={() => markRead(n.ID)}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}
