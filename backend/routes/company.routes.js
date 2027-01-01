import { Router } from "express";
import {
  getCompanies,
  getCompanyById,
  registerCompany,
  updateCompany,
} from "../controllers/company.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRecruiter } from "../middlewares/role.middleware.js";
import { uploadSingleFile } from "../middlewares/upload.middleware.js";

const router = Router();

router.post("/register", requireAuth, requireRecruiter, registerCompany);
router.get("/getcompanies", requireAuth, requireRecruiter, getCompanies);
router.get("/getcompanybyid/:id", getCompanyById);
router.put("/updatecompany/:id", requireAuth, requireRecruiter, uploadSingleFile, updateCompany);

export default router;
