import { Router } from "express";
import {
  getAdminJobs,
  getAllJobs,
  getJobById,
  postJob,
  updateJob,
} from "../controllers/job.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRecruiter } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/getalljobs", getAllJobs);
router.get("/getadminjobs", requireAuth, requireRecruiter, getAdminJobs);
router.get("/getjobbyid/:id", getJobById);
router.post("/postjob", requireAuth, requireRecruiter, postJob);
router.put("/updatejob/:id", requireAuth, requireRecruiter, updateJob);

export default router;
