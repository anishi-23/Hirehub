import cookieParser from "cookie-parser";
import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import apiRoutes from "./routes/api.js";

const app = express();
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "HireHub API is running" });
});
app.use("/api", apiRoutes);
const frontendDist = path.resolve(backendDirectory, "../frontend/dist");
const frontendIndex = path.resolve(frontendDist, "index.html");

if (existsSync(frontendIndex)) {
  app.use(express.static(frontendDist));
} else {
  app.get("/", (_req, res) => {
    res.json({ success: true, message: "HireHub API is running", health: "/api/health" });
  });
}
app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ success: false, message: "API endpoint not found" });
  }
  if (req.method !== "GET") return next();
  if (existsSync(frontendIndex)) {
    return res.sendFile(frontendIndex);
  }
  return res.status(404).json({ success: false, message: "Not found" });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ success: false, message: "Internal Server Error" });
});

export default app;
