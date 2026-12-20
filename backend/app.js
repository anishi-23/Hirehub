import cookieParser from "cookie-parser";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import apiRoutes from "./routes/api.js";

const app = express();
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api", apiRoutes);
app.use(express.static(path.resolve(backendDirectory, "../frontend/dist")));
app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return res.status(404).json({ success: false, message: "API endpoint not found" });
  }
  if (req.method !== "GET") return next();
  res.sendFile(path.resolve(backendDirectory, "../frontend/dist/index.html"));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ success: false, message: "Internal Server Error" });
});

export default app;
