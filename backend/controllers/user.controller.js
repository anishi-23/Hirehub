import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { clearAuthCookie, setAuthCookie } from "../utils/cookie.js";
import { toPublicUser } from "../utils/helpers.js";

export const getCurrentUser = asyncHandler(async (req, res) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.json({ success: true, user: null });
  }

  try {
    const { userId } = jwt.verify(token, process.env.SECRET_KEY);
    const user = await User.findById(userId).select("-password");
    if (!user) {
      clearAuthCookie(res);
      return res.json({ success: true, user: null });
    }
    return res.json({ success: true, user: toPublicUser(user) });
  } catch {
    clearAuthCookie(res);
    return res.json({ success: true, user: null });
  }
});

export const registerUser = asyncHandler(async (req, res) => {
  const { fullname, email, phoneNumber, password, role } = req.body;
  if (!fullname || !email || !phoneNumber || !password || !role) {
    return res.status(400).json({ success: false, message: "All required fields must be filled" });
  }
  if (!["student", "recruiter"].includes(role)) {
    return res.status(400).json({ success: false, message: "Invalid account role." });
  }

  const normalizedPhone = String(phoneNumber).trim();
  if (!/^[0-9+\-\s()]{7,20}$/.test(normalizedPhone)) {
    return res.status(400).json({ success: false, message: "Please enter a valid phone number." });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(400).json({ success: false, message: "User already exists with this email." });
  }

  const photo = await uploadBufferToCloudinary(req.file, "profiles");
  const user = await User.create({
    fullname: String(fullname).trim(),
    email: normalizedEmail,
    phoneNumber: normalizedPhone,
    password: await bcrypt.hash(password, 10),
    role,
    profile: { profilePhoto: photo?.secure_url || "", skills: [] },
  });

  setAuthCookie(res, user._id);
  return res.status(201).json({
    success: true,
    message: "Account created successfully.",
    user: toPublicUser(user),
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({
      success: false,
      message: "Please enter your email, password, and role.",
    });
  }
  if (!["student", "recruiter"].includes(role)) {
    return res.status(400).json({ success: false, message: "Invalid account role." });
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ success: false, message: "Incorrect email or password." });
  }
  if (role !== user.role) {
    return res.status(400).json({ success: false, message: "Account doesn't exist with current role." });
  }

  setAuthCookie(res, user._id);
  return res.json({
    success: true,
    message: `Welcome back ${user.fullname}`,
    user: toPublicUser(user),
  });
});

export const logoutUser = (_req, res) => {
  clearAuthCookie(res);
  return res.json({ success: true, message: "Logged out successfully." });
};

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  const { fullname, email, phoneNumber, bio, skills } = req.body;
  if (fullname !== undefined && String(fullname).trim()) {
    user.fullname = String(fullname).trim();
  }
  if (email !== undefined && String(email).trim()) {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (normalizedEmail !== user.email) {
      const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
      if (existing) {
        return res.status(400).json({ success: false, message: "That email is already in use." });
      }
      user.email = normalizedEmail;
    }
  }
  if (phoneNumber !== undefined && String(phoneNumber).trim()) {
    const normalizedPhone = String(phoneNumber).trim();
    if (!/^[0-9+\-\s()]{7,20}$/.test(normalizedPhone)) {
      return res.status(400).json({ success: false, message: "Please enter a valid phone number." });
    }
    user.phoneNumber = normalizedPhone;
  }

  if (!user.profile) user.profile = {};
  if (bio !== undefined) user.profile.bio = String(bio).trim();
  if (skills !== undefined) {
    user.profile.skills = String(skills)
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
  }
  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file, "resumes");
    user.profile.resume = uploaded.secure_url;
    user.profile.resumeOriginalName = req.file.originalname;
  }

  await user.save();
  return res.json({
    success: true,
    message: "Profile updated successfully",
    user: toPublicUser(user),
  });
});
