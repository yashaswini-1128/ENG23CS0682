import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import {
  AppBar, Box, Container, CssBaseline, Tab, Tabs, Toolbar, Typography,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";

import { AllNotificationsPage } from "./pages/AllNotificationsPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { logger } from "../../logging-middleware/logger.js";

const theme = createTheme({
  palette: {
    primary: { main: "#1976d2" },
    secondary: { main: "#f57c00" },
    background: { default: "#f4f6f8" },
  },
  typography: { fontFamily: "'Inter', 'Roboto', sans-serif" },
});

function NavTabs() {
  const location = useLocation();
  const currentTab = location.pathname === "/priority" ? 1 : 0;

  return (
    <Tabs value={currentTab} textColor="inherit" indicatorColor="secondary"
      sx={{ "& .MuiTab-root": { fontWeight: 600, textTransform: "none", fontSize: 15 } }}>
      <Tab
        label="All Notifications"
        icon={<NotificationsIcon fontSize="small" />}
        iconPosition="start"
        component={NavLink}
        to="/"
      />
      <Tab
        label="Priority Inbox"
        icon={<StarIcon fontSize="small" />}
        iconPosition="start"
        component={NavLink}
        to="/priority"
      />
    </Tabs>
  );
}

export default function App() {
  logger.info("App", "Application mounted");

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppBar position="sticky" elevation={2}>
          <Toolbar>
            <Typography variant="h6" fontWeight={700} sx={{ mr: 3, letterSpacing: 0.5 }}>
              📢 Campus Notifications
            </Typography>
            <NavTabs />
          </Toolbar>
        </AppBar>

        <Box sx={{ minHeight: "calc(100vh - 64px)", backgroundColor: "background.default", py: 2 }}>
          <Container maxWidth="md">
            <Routes>
              <Route path="/" element={<AllNotificationsPage />} />
              <Route path="/priority" element={<NotificationsPage />} />
            </Routes>
          </Container>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}