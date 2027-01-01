import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireRole = (...allowedRoles) =>
  asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.userId).select("role");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not authenticated." });
    }
    if (!allowedRoles.includes(user.role)) {
      const label = allowedRoles.length === 1 ? `${allowedRoles[0]}s` : allowedRoles.join(" or ");
      return res.status(403).json({
        success: false,
        message: `Only ${label} can perform this action.`,
      });
    }
    req.userRole = user.role;
    return next();
  });

export const requireRecruiter = requireRole("recruiter");
export const requireStudent = requireRole("student");
