import { Router } from "express";
import {
  applyJob,
  getAppliedJobs,
  getJobApplicants,
  updateApplicationStatus,
} from "../controllers/application.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRecruiter, requireStudent } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/getappliedjobs", requireAuth, getAppliedJobs);
router.post("/applyjob/:id", requireAuth, requireStudent, applyJob);
router.get("/applicants/:id", requireAuth, requireRecruiter, getJobApplicants);
router.put("/updatestatus/:id", requireAuth, requireRecruiter, updateApplicationStatus);

export default router;
