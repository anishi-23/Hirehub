import Application from "../models/Application.js";
import Job from "../models/Job.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { isValidObjectId } from "../utils/helpers.js";

export const getAppliedJobs = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.userId })
    .sort({ createdAt: -1 })
    .populate({ path: "job", populate: { path: "company" } });
  return res.json({ applications, success: true });
});

export const applyJob = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid job ID.", success: false });
  }
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found", success: false });

  if (await Application.findOne({ job: job._id, applicant: req.userId })) {
    return res.status(400).json({ message: "You have already applied for this job", success: false });
  }

  const application = await Application.create({ job: job._id, applicant: req.userId });
  job.applications.push(application._id);
  await job.save();
  return res.status(201).json({ message: "Job applied successfully.", application, success: true });
});

export const getJobApplicants = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid job ID.", success: false });
  }
  const job = await Job.findById(req.params.id).populate({
    path: "applications",
    options: { sort: { createdAt: -1 } },
    populate: { path: "applicant", select: "-password" },
  });
  if (!job) return res.status(404).json({ message: "Job not found.", success: false });
  if (String(job.created_by) !== String(req.userId)) {
    return res.status(403).json({
      message: "Not authorized to view applicants for this job.",
      success: false,
    });
  }
  return res.json({ job, success: true });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid application ID.", success: false });
  }
  const normalizedStatus = String(req.body.status || "").trim().toLowerCase();
  if (!["pending", "accepted", "rejected"].includes(normalizedStatus)) {
    return res.status(400).json({
      message: "Status must be pending, accepted, or rejected.",
      success: false,
    });
  }

  const application = await Application.findById(req.params.id).populate("job");
  if (!application) return res.status(404).json({ message: "Application not found", success: false });
  if (!application.job || String(application.job.created_by) !== String(req.userId)) {
    return res.status(403).json({
      message: "Not authorized to update this application.",
      success: false,
    });
  }

  application.status = normalizedStatus;
  await application.save();
  return res.json({
    message: "Status updated successfully",
    status: application.status,
    applicationId: application._id,
    success: true,
  });
});
