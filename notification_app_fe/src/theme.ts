/** Material UI theme — kept lean so the design carries the polish. */

import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#2c6bed" },
    background: { default: "#f4f6fb" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily:
      '"Inter", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
    h6: { fontWeight: 600 },
  },
});
