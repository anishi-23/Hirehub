import Company from "../models/Company.js";
import Job from "../models/Job.js";
import { fetchExternalJobs } from "../services/externalJobs.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { escapeRegex, isValidObjectId } from "../utils/helpers.js";

export const getAllJobs = asyncHandler(async (req, res) => {
  const rawKeyword = String(req.query.keyword || "").trim();
  const safePattern = escapeRegex(rawKeyword);

  const filter = rawKeyword
    ? {
        $or: [
          { title: { $regex: safePattern, $options: "i" } },
          { description: { $regex: safePattern, $options: "i" } },
          { location: { $regex: safePattern, $options: "i" } },
          { jobType: { $regex: safePattern, $options: "i" } },
          { requirements: { $elemMatch: { $regex: safePattern, $options: "i" } } },
        ],
      }
    : {};

  const jobs = await Job.find(filter).populate("company").sort({ createdAt: -1 });
  const shouldFetchExternal = Boolean(rawKeyword) || jobs.length === 0;
  if (!shouldFetchExternal) {
    return res.json({ jobs, success: true });
  }

  try {
    const allExternal = await fetchExternalJobs();
    let matchedExternal = allExternal;
    if (rawKeyword) {
      const normalizedKeyword = rawKeyword.toLowerCase();
      matchedExternal = allExternal.filter((job) => {
        const searchable = [
          job.title,
          job.description,
          job.company?.name,
          job.location,
          job.jobType,
          ...(job.requirements || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return searchable.includes(normalizedKeyword);
      });
    }
    return res.json({ jobs: [...jobs, ...matchedExternal.slice(0, 24)], success: true });
  } catch (error) {
    console.error("External job fetch error:", error.message);
    return res.json({
      jobs,
      success: true,
      externalSearchWarning: "Live external job listings are temporarily unavailable.",
    });
  }
});

export const getAdminJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ created_by: req.userId })
    .sort({ createdAt: -1 })
    .populate("company");
  return res.json({ jobs, success: true });
});

export const getJobById = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid job ID.", success: false });
  }
  const job = await Job.findById(req.params.id)
    .populate("company")
    .populate("applications");
  if (!job) return res.status(404).json({ message: "Job not found.", success: false });
  return res.json({ job, success: true });
});

export const postJob = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    requirements,
    salary,
    location,
    jobType,
    experience,
    position,
    companyId,
  } = req.body;

  if (
    !title ||
    !description ||
    !requirements ||
    salary === undefined ||
    salary === "" ||
    !location ||
    !jobType ||
    experience === undefined ||
    experience === "" ||
    position === undefined ||
    position === "" ||
    !companyId
  ) {
    return res.status(400).json({ message: "Please fill in all job fields.", success: false });
  }

  const parsedSalary = Number(salary);
  const parsedExperience = Number(experience);
  const parsedPosition = Number(position);
  if (!Number.isFinite(parsedSalary) || parsedSalary < 0) {
    return res.status(400).json({ message: "Salary must be a valid non-negative number.", success: false });
  }
  if (!Number.isFinite(parsedExperience) || parsedExperience < 0) {
    return res.status(400).json({ message: "Experience must be a valid non-negative number.", success: false });
  }
  if (!Number.isInteger(parsedPosition) || parsedPosition < 1) {
    return res.status(400).json({ message: "Number of positions must be at least 1.", success: false });
  }
  if (!isValidObjectId(companyId)) {
    return res.status(400).json({ message: "Please select a valid company.", success: false });
  }

  const company = await Company.findById(companyId);
  if (!company) return res.status(404).json({ message: "Selected company not found.", success: false });
  if (String(company.userId) !== String(req.userId)) {
    return res.status(403).json({ message: "Not authorized to post jobs for this company.", success: false });
  }

  const requirementsArray = Array.isArray(requirements)
    ? requirements.map((r) => String(r).trim()).filter(Boolean)
    : String(requirements).split(",").map((r) => r.trim()).filter(Boolean);

  const job = await Job.create({
    title: String(title).trim(),
    description: String(description).trim(),
    requirements: requirementsArray,
    salary: parsedSalary,
    location: String(location).trim(),
    jobType: String(jobType).trim(),
    experienceLevel: parsedExperience,
    position: parsedPosition,
    company: companyId,
    created_by: req.userId,
  });

  return res.status(201).json({ message: "New job created successfully.", job, success: true });
});

export const updateJob = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid job ID." });
  }

  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ success: false, message: "Job not found" });
  if (String(job.created_by) !== String(req.userId)) {
    return res.status(403).json({ success: false, message: "Not authorized to update this job." });
  }

  const {
    title,
    description,
    requirements,
    salary,
    location,
    jobType,
    experience,
    position,
    companyId,
  } = req.body;

  if (title !== undefined && String(title).trim()) job.title = String(title).trim();
  if (description !== undefined && String(description).trim()) job.description = String(description).trim();
  if (requirements !== undefined) {
    job.requirements = Array.isArray(requirements)
      ? requirements.map((r) => String(r).trim()).filter(Boolean)
      : String(requirements).split(",").map((r) => r.trim()).filter(Boolean);
  }
  if (salary !== undefined && salary !== "") {
    const parsedSalary = Number(salary);
    if (!Number.isFinite(parsedSalary) || parsedSalary < 0) {
      return res.status(400).json({ success: false, message: "Salary must be a valid non-negative number." });
    }
    job.salary = parsedSalary;
  }
  if (location !== undefined && String(location).trim()) job.location = String(location).trim();
  if (jobType !== undefined && String(jobType).trim()) job.jobType = String(jobType).trim();
  if (experience !== undefined && experience !== "") {
    const parsedExperience = Number(experience);
    if (!Number.isFinite(parsedExperience) || parsedExperience < 0) {
      return res.status(400).json({ success: false, message: "Experience must be a valid non-negative number." });
    }
    job.experienceLevel = parsedExperience;
  }
  if (position !== undefined && position !== "") {
    const parsedPosition = Number(position);
    if (!Number.isInteger(parsedPosition) || parsedPosition < 1) {
      return res.status(400).json({ success: false, message: "Number of positions must be at least 1." });
    }
    job.position = parsedPosition;
  }
  if (companyId) {
    if (!isValidObjectId(companyId)) {
      return res.status(400).json({ success: false, message: "Please select a valid company." });
    }
    const company = await Company.findById(companyId);
    if (!company || String(company.userId) !== String(req.userId)) {
      return res.status(403).json({ success: false, message: "Not authorized to assign this company." });
    }
    job.company = companyId;
  }

  await job.save();
  await job.populate("company");
  return res.json({ success: true, message: "Job updated successfully", job });
});
