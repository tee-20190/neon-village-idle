import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/chromeTokens.css";
import "./index.css";
import { ErrorBoundary } from "./ui/ErrorBoundary";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
