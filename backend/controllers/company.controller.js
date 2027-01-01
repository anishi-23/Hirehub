import Company from "../models/Company.js";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { escapeRegex, isValidObjectId } from "../utils/helpers.js";

export const registerCompany = asyncHandler(async (req, res) => {
  const companyName = String(req.body.companyName || "").trim();
  if (!companyName) {
    return res.status(400).json({ message: "Company name is required.", success: false });
  }
  const existing = await Company.findOne({
    name: { $regex: `^${escapeRegex(companyName)}$`, $options: "i" },
  });
  if (existing) {
    return res.status(400).json({ message: "This company already exists.", success: false });
  }

  const company = await Company.create({ name: companyName, userId: req.userId });
  return res.status(201).json({
    message: "Company registered successfully.",
    company,
    success: true,
  });
});

export const getCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find({ userId: req.userId }).sort({ createdAt: -1 });
  return res.json({ companies, success: true });
});

export const getCompanyById = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid company ID.", success: false });
  }
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ message: "Company not found.", success: false });
  return res.json({ company, success: true });
});

export const updateCompany = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid company ID." });
  }

  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ success: false, message: "Company not found." });
  if (String(company.userId) !== String(req.userId)) {
    return res.status(403).json({ success: false, message: "Not authorized to update this company." });
  }

  const { name, description, website, location } = req.body;
  if (name !== undefined && String(name).trim()) {
    const trimmedName = String(name).trim();
    if (trimmedName.toLowerCase() !== company.name.toLowerCase()) {
      const duplicate = await Company.findOne({
        name: { $regex: `^${escapeRegex(trimmedName)}$`, $options: "i" },
        _id: { $ne: company._id },
      });
      if (duplicate) {
        return res.status(400).json({ success: false, message: "Another company already uses this name." });
      }
    }
    company.name = trimmedName;
  }
  if (description !== undefined) company.description = String(description).trim();
  if (website !== undefined) company.website = String(website).trim();
  if (location !== undefined) company.location = String(location).trim();
  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file, "company-logos");
    company.logo = uploaded.secure_url;
  }

  await company.save();
  return res.json({ success: true, message: "Company updated successfully", company });
});
