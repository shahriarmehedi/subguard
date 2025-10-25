import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initSentry, initPostHog, analytics } from "./lib/monitoring";

// Initialize monitoring in production
initSentry();
initPostHog();

// Track Core Web Vitals for performance monitoring
if (import.meta.env.PROD) {
  analytics.trackWebVitals();
}

createRoot(document.getElementById("root")!).render(<App />);
