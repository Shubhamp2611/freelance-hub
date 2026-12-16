const Job = require('../models/Job');
const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const applyToJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  if (job.status !== 'open') {
    throw new ApiError(400, 'Cannot apply to a closed job');
  }

  const application = await Application.create({
    job: job._id,
    freelancer: req.user._id,
    proposal: req.body.proposal,
    bidAmount: req.body.bidAmount,
  });

  res.status(201).json({ success: true, data: application });
});

const getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  if (job.client.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: only the job owner can view applicants');
  }

  const applications = await Application.find({ job: job._id })
    .populate('freelancer', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: applications });
});

const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ freelancer: req.user._id })
    .populate('job', 'title status budget')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: applications });
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  const job = await Job.findById(application.job);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  if (job.client.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: only the job owner can update application status');
  }
  if (application.status !== 'pending') {
    throw new ApiError(400, 'Application has already been decided');
  }

  const { status } = req.body;
  application.status = status;
  await application.save();

  if (status === 'accepted') {
    job.status = 'closed';
    await job.save();
    await Application.updateMany(
      { job: job._id, _id: { $ne: application._id }, status: 'pending' },
      { $set: { status: 'rejected' } }
    );
  }

  res.status(200).json({ success: true, data: application });
});

module.exports = {
  applyToJob,
  getJobApplications,
  getMyApplications,
  updateApplicationStatus,
};
