import { AppBar, Toolbar, Typography, Button, Container, Box, Link as MuiLink } from "@mui/material";
import { NavLink, Outlet } from "react-router-dom";
import { fetchFeed } from "../api/fetchFeed";
import { useFetch } from "../hooks/useFetch";
//import Disclaimer from "./Disclaimer";

const navItems = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/saved", label: "Saved", end: false },
  { to: "/about", label: "About", end: false },
];

export default function AppLayout() {
  const feed = useFetch(fetchFeed); // fetchFeed is module-level, so it's a stable reference

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <MuiLink
        href="#main"
        sx={{
          position: "absolute", left: -9999, top: 8, zIndex: 2000,
          bgcolor: "background.paper", p: 1,
          "&:focus": { left: 8 },
        }}
      >
        Skip to main content
      </MuiLink>

      <AppBar position="static" component="header">
        <Toolbar sx={{ flexWrap: "wrap", gap: 1 }}>
          <Typography variant="h6" component="p" sx={{ flexGrow: 1 }}>
            Earthquake Monitor
          </Typography>
          <Box component="nav" aria-label="Main">
            {navItems.map((item) => (
              <Button
                key={item.to}
                component={NavLink}
                to={item.to}
                end={item.end}
                color="inherit"
                sx={{ "&.active": { bgcolor: "rgba(255,255,255,0.18)" } }}
              >
                {item.label}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>

      <Container component="main" id="main" tabIndex={-1} sx={{ flexGrow: 1, py: 3 }}>
        <Outlet context={feed} />
      </Container>

      <Box component="footer" sx={{ py: 2, borderTop: 1, borderColor: "divider" }}>
        <Container>
          {/* <Disclaimer /> */}
        </Container>
      </Box>
    </Box>
  );
}