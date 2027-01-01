import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { HireHubProvider } from "@/state/HireHubContext";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <HireHubProvider>
        <ThemeProvider>
          <App />
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </HireHubProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
