import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";

import "./index.css";
import { App } from "./App";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found.");
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{ duration: 3500, style: { fontSize: "14px" } }}
    />
  </StrictMode>,
);
