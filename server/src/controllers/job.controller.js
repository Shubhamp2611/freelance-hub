const mongoose = require('mongoose');
const Job = require('../models/Job');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const listJobs = asyncHandler(async (req, res) => {
  const { search, skill, minBudget, maxBudget, status, page, limit } = req.query;
  const filter = { status };

  if (search) {
    filter.$text = { $search: search };
  }
  if (skill) {
    filter.skills = { $regex: new RegExp(`^${escapeRegex(skill)}$`, 'i') };
  }
  if (minBudget !== undefined || maxBudget !== undefined) {
    filter.budget = {};
    if (minBudget !== undefined) filter.budget.$gte = minBudget;
    if (maxBudget !== undefined) filter.budget.$lte = maxBudget;
  }

  const skip = (page - 1) * limit;
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('client', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Job.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: jobs,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

const getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ client: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: jobs });
});

const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('client', 'name');
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  res.status(200).json({ success: true, data: job });
});

const createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({
    ...req.body,
    client: req.user._id,
  });
  res.status(201).json({ success: true, data: job });
});

const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  if (job.client.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: only the job owner can update this job');
  }
  if (job.status !== 'open') {
    throw new ApiError(400, 'Cannot update a closed job');
  }

  Object.assign(job, req.body);
  await job.save();
  res.status(200).json({ success: true, data: job });
});

const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  if (job.client.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: only the job owner can delete this job');
  }

  if (mongoose.models.Application) {
    await mongoose.models.Application.deleteMany({ job: job._id });
  }
  await job.deleteOne();

  res.status(200).json({ success: true, data: { message: 'Job deleted' } });
});

module.exports = {
  listJobs,
  getMyJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
};
