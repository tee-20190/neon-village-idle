import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import "./styles/chromeTokens.css";
import "./index.css";
import { ErrorBoundary } from "./ui/ErrorBoundary";

// The combined prototype runs the reimagined app by default.
// Use `?legacy=1` to mount the original NV idle app for reference.
const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
const useLegacy = params.get("legacy") === "1";

const ReimaginedApp = lazy(() => import("./reimagined/App"));
const LegacyApp = lazy(() => import("./App"));

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <Suspense fallback={<div style={{ padding: 24, color: "#84f7d5" }}>Loading...</div>}>
      {useLegacy ? <LegacyApp /> : <ReimaginedApp />}
    </Suspense>
  </ErrorBoundary>
);
