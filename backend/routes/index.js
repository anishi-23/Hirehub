import { Router } from "express";
import userRoutes from "./user.routes.js";
import companyRoutes from "./company.routes.js";
import jobRoutes from "./job.routes.js";
import applicationRoutes from "./application.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "HireHub API is running" });
});

router.use("/user", userRoutes);
router.use("/company", companyRoutes);
router.use("/job", jobRoutes);
router.use("/application", applicationRoutes);

export default router;
