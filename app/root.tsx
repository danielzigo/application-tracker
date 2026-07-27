import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { 
  ThemeProvider, 
  createTheme, 
  CssBaseline, 
  Container, 
  Box, 
  Typography,
  Link,
} from "@mui/material";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

// builds theme object – to customise typography, colours, dark mode, etc.
const theme = createTheme({
  palette: {
    primary: {
      main: "#1565c0",
    },
    mode: "light",
  },
});
// can the hex be replaced with a variable?
// const primaryColor = "#1565c0";

// CssBaseline provides a base CSS reset and global styles (like normalize.css)
export default function App() {
  const year = new Date().getFullYear();

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="md" sx={{ pt: 4 }}>
				<Typography variant="h5" component="h1" sx={{ mb: 2 }}>
					Job Applications Tracker
				</Typography>
			</Container>

      <Outlet />

      <Box component="footer" sx={{ py: 3, textAlign: "center" }}>
				<Typography variant="caption" color="text.secondary">
					&copy; {year} <Link href="https://shydeveloper.com/" target="_blank" rel="noopener noreferrer" sx={{ pr: 0.5 }}>ShyDeveloper</Link> 
          <img
            src="/shydeveloper.svg"
            alt="ShyDeveloper"
            width={20}
            height={20}
            style={{ display: "inline-block", verticalAlign: "middle" }}
          /> 
          <span style={{ paddingLeft: "2px" }}> — built with React Router 7, TypeScript, MUI, and better-sqlite3. Tested with Playwright.</span>
          
				</Typography>
			</Box>
    </ThemeProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
