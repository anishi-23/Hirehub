import { Router } from "express";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateProfile,
} from "../controllers/user.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { uploadSingleFile } from "../middlewares/upload.middleware.js";

const router = Router();

router.get("/me", getCurrentUser);
router.post("/register", uploadSingleFile, registerUser);
router.post("/login", loginUser);
router.get("/logout", logoutUser);
router.put("/update", requireAuth, uploadSingleFile, updateProfile);

export default router;
