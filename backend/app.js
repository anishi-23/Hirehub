import cookieParser from "cookie-parser";
import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import apiRoutes from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";

const app = express();
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(backendDirectory, "../frontend/dist");
const frontendIndex = path.resolve(frontendDist, "index.html");

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api", apiRoutes);

if (existsSync(frontendIndex)) {
  app.use(express.static(frontendDist));
} else {
  app.get("/", (_req, res) => {
    res.json({ success: true, message: "HireHub API is running", health: "/api/health" });
  });
}

app.use(notFoundHandler(() => existsSync(frontendIndex), frontendIndex));
app.use(errorHandler);

export default app;
