import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import Application from "../models/Application.js";
import Company from "../models/Company.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import requireAuth from "../middleware/auth.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

function uploadFile(file, folder) {
  if (!file) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "auto" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
    stream.end(file.buffer);
  });
}

router.post("/user/register", upload.single("file"), asyncRoute(async (req, res) => {
  const { fullname, email, phoneNumber, password, role } = req.body;
  if (!fullname || !email || !phoneNumber || !password || !role) {
    return res.status(400).json({ success: false, message: "All required fields must be filled" });
  }
  if (!["student", "recruiter"].includes(role)) {
    return res.status(400).json({ success: false, message: "Invalid account role." });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(400).json({ success: false, message: "User already exists with this email." });
  }
  const photo = await uploadFile(req.file, "profiles");
  const user = await User.create({
    fullname: String(fullname).trim(),
    email: normalizedEmail,
    phoneNumber,
    password: await bcrypt.hash(password, 10),
    role,
    profile: { profilePhoto: photo?.secure_url || "" },
  });
  const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY, { expiresIn: "1d" });
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    user: {
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      profile: user.profile,
    },
  });
}));

router.post("/user/login", asyncRoute(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ success: false, message: "Something is missing" });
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
  const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY, { expiresIn: "1d" });
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
  res.json({
    success: true,
    message: `Welcome back ${user.fullname}`,
    user: {
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      profile: user.profile,
    },
  });
}));

router.get("/user/logout", (_req, res) => {
  res.clearCookie("token", { httpOnly: true, sameSite: "strict", path: "/" });
  res.json({ success: true, message: "Logged out successfully." });
});

router.put("/user/update", requireAuth, upload.single("file"), asyncRoute(async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  const { fullname, email, phoneNumber, bio, skills } = req.body;
  if (fullname) user.fullname = fullname;
  if (email) user.email = email;
  if (phoneNumber) user.phoneNumber = phoneNumber;
  if (bio) user.profile.bio = bio;
  if (skills) user.profile.skills = skills.split(",").map((skill) => skill.trim());
  if (req.file) {
    const uploaded = await uploadFile(req.file, "resumes");
    user.profile.resume = uploaded.secure_url;
    user.profile.resumeOriginalName = req.file.originalname;
  }
  await user.save();
  res.json({ success: true, message: "Profile updated successfully", user });
}));

router.post("/company/register", requireAuth, asyncRoute(async (req, res) => {
  const { companyName } = req.body;
  if (!companyName) {
    return res.status(400).json({ message: "Company name is required.", success: false });
  }
  if (await Company.findOne({ name: companyName })) {
    return res.status(400).json({ message: "This company already exists.", success: false });
  }
  const company = await Company.create({ name: companyName, userId: req.userId });
  res.status(201).json({ message: "Company registered successfully.", company, success: true });
}));

router.get("/company/getcompanies", requireAuth, asyncRoute(async (req, res) => {
  const companies = await Company.find({ userId: req.userId });
  if (!companies.length) {
    return res.status(404).json({ message: "Companies not found.", success: false });
  }
  res.json({ companies, success: true });
}));

router.get("/company/getcompanybyid/:id", asyncRoute(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ message: "Company not found.", success: false });
  res.json({ company, success: true });
}));

router.put("/company/updatecompany/:id", upload.single("file"), asyncRoute(async (req, res) => {
  const { name, description, website, location } = req.body;
  const updates = { name, description, website, location };
  if (req.file) {
    const uploaded = await uploadFile(req.file, "company-logos");
    updates.logo = uploaded.secure_url;
  }
  const company = await Company.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!company) return res.status(404).json({ success: false, message: "Company not found" });
  res.json({ success: true, message: "Company updated successfully", company });
}));

router.get("/job/getalljobs", asyncRoute(async (req, res) => {
  const keyword = req.query.keyword || "";
  const jobs = await Job.find({
    $or: [
      { title: { $regex: keyword, $options: "i" } },
      { description: { $regex: keyword, $options: "i" } },
    ],
  }).populate("company").sort({ createdAt: -1 });

  if (!keyword) {
    return res.json({ jobs, success: true });
  }

  try {
    const fallbackResponse = await fetch("https://www.arbeitnow.com/api/job-board-api");
    if (!fallbackResponse.ok) {
      throw new Error(`Fallback job search failed with status ${fallbackResponse.status}`);
    }
    const fallbackData = await fallbackResponse.json();
    const normalizedKeyword = keyword.trim().toLowerCase();
    const fallbackJobs = (fallbackData.data || [])
      .filter((job) => {
        const searchable = [
          job.title,
          job.description,
          job.company_name,
          job.location,
        ].filter(Boolean).join(" ").toLowerCase();
        return searchable.includes(normalizedKeyword);
      })
      .slice(0, 20)
      .map((job) => ({
        _id: `external-${job.slug}`,
        title: job.title,
        description: job.description || "View this external listing for full details.",
        location: job.location || "Location unavailable",
        jobType: job.job_types?.join(", ") || "Not specified",
        position: 1,
        salary: "View listing",
        createdAt: job.created_at ? new Date(job.created_at * 1000).toISOString() : new Date().toISOString(),
        externalUrl: job.url,
        company: {
          name: job.company_name || "External employer",
          logo: job.company_logo || "",
        },
      }));

    res.json({ jobs: [...jobs, ...fallbackJobs], success: true });
  } catch (error) {
    console.error(error);
    res.json({ jobs, success: true, externalSearchWarning: "Live job search is temporarily unavailable." });
  }
}));

router.get("/job/getadminjobs", requireAuth, asyncRoute(async (req, res) => {
  const jobs = await Job.find({ created_by: req.userId })
    .sort({ createdAt: -1 })
    .populate("company");
  if (!jobs.length) return res.status(404).json({ message: "Jobs not found.", success: false });
  res.json({ jobs, success: true });
}));

router.get("/job/getjobbyid/:id", asyncRoute(async (req, res) => {
  const job = await Job.findById(req.params.id).populate("applications");
  if (!job) return res.status(404).json({ message: "Job not found.", success: false });
  res.json({ job, success: true });
}));

router.post("/job/postjob", requireAuth, asyncRoute(async (req, res) => {
  const {
    title, description, requirements, salary, location, jobType,
    experience, position, companyId,
  } = req.body;
  if (!title || !description || !requirements || !salary || !location ||
      !jobType || !experience || !position || !companyId) {
    return res.status(400).json({ message: "Something is missing.", success: false });
  }
  const job = await Job.create({
    title,
    description,
    requirements: Array.isArray(requirements)
      ? requirements
      : requirements.split(",").map((requirement) => requirement.trim()),
    salary: Number(salary),
    location,
    jobType,
    experienceLevel: experience,
    position,
    company: companyId,
    created_by: req.userId,
  });
  res.status(201).json({ message: "New job created successfully.", job, success: true });
}));

router.put("/job/updatejob/:id", asyncRoute(async (req, res) => {
  const {
    title, description, requirements, salary, location, jobType,
    experience, position, companyId,
  } = req.body;
  const requirementsArray = typeof requirements === "string"
    ? requirements.split(",").map((requirement) => requirement.trim())
    : requirements || [];
  const job = await Job.findByIdAndUpdate(req.params.id, {
    title, description, requirements: requirementsArray, salary, location,
    jobType, experienceLevel: experience, position, company: companyId,
  }, { new: true }).populate("company");
  if (!job) return res.status(404).json({ success: false, message: "Job not found" });
  res.json({ success: true, message: "Job updated successfully", job });
}));

router.get("/application/getappliedjobs", requireAuth, asyncRoute(async (req, res) => {
  const applications = await Application.find({ applicant: req.userId })
    .sort({ createdAt: -1 })
    .populate({ path: "job", populate: { path: "company" } });
  if (!applications.length) {
    return res.status(404).json({ message: "No Applications found", success: false });
  }
  res.json({ applications, success: true });
}));

router.post("/application/applyjob/:id", requireAuth, asyncRoute(async (req, res) => {
  if (await Application.findOne({ job: req.params.id, applicant: req.userId })) {
    return res.status(400).json({ message: "You have already applied for this job", success: false });
  }
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found", success: false });
  const application = await Application.create({ job: job._id, applicant: req.userId });
  job.applications.push(application._id);
  await job.save();
  res.status(201).json({ message: "Job applied successfully.", success: true });
}));

router.get("/application/applicants/:id", requireAuth, asyncRoute(async (req, res) => {
  const job = await Job.findById(req.params.id).populate({
    path: "applications",
    options: { sort: { createdAt: -1 } },
    populate: { path: "applicant" },
  });
  if (!job) return res.status(404).json({ message: "Job not found.", success: false });
  res.json({ job, success: true });
}));

router.put("/application/updatestatus/:id", requireAuth, asyncRoute(async (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ message: "Status is required", success: false });
  const application = await Application.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found", success: false });
  application.status = status.toLowerCase();
  await application.save();
  res.json({ message: "Status updated successfully", success: true });
}));

export default router;
