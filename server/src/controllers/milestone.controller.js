const Job = require('../models/Job');
const Application = require('../models/Application');
const Milestone = require('../models/Milestone');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { findOwnedJob } = require('../utils/ownership');

function summarizeMilestones(milestones) {
  const totalAmount = milestones.reduce((sum, m) => sum + m.amount, 0);
  const paidAmount = milestones
    .filter((m) => m.status === 'paid')
    .reduce((sum, m) => sum + m.amount, 0);
  return {
    totalAmount,
    paidAmount,
    remainingAmount: totalAmount - paidAmount,
  };
}

const getJobMilestones = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('client', 'name');
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  const isOwner = job.client._id.toString() === req.user._id.toString();
  const acceptedApp = isOwner
    ? null
    : await Application.findOne({
        job: job._id,
        freelancer: req.user._id,
        status: 'accepted',
      });

  if (!isOwner && !acceptedApp) {
    throw new ApiError(403, 'Forbidden: only the job owner or accepted freelancer can view milestones');
  }

  const milestones = await Milestone.find({ job: job._id }).sort({ createdAt: 1 });
  res.status(200).json({
    success: true,
    data: {
      job: { _id: job._id, title: job.title, budget: job.budget, status: job.status },
      milestones,
      summary: summarizeMilestones(milestones),
    },
  });
});

const createMilestone = asyncHandler(async (req, res) => {
  const job = await findOwnedJob(
    req.params.id,
    req.user._id,
    'Forbidden: only the job owner can add milestones'
  );

  const acceptedApp = await Application.findOne({ job: job._id, status: 'accepted' });
  if (!acceptedApp) {
    throw new ApiError(400, 'Milestones can only be added after accepting a freelancer');
  }

  const milestone = await Milestone.create({
    job: job._id,
    title: req.body.title,
    amount: req.body.amount,
  });

  res.status(201).json({ success: true, data: milestone });
});

const completeMilestone = asyncHandler(async (req, res) => {
  const milestone = await Milestone.findById(req.params.id);
  if (!milestone) {
    throw new ApiError(404, 'Milestone not found');
  }

  const acceptedApp = await Application.findOne({
    job: milestone.job,
    freelancer: req.user._id,
    status: 'accepted',
  });
  if (!acceptedApp) {
    throw new ApiError(403, 'Forbidden: only the accepted freelancer can complete milestones');
  }

  if (milestone.status !== 'pending') {
    throw new ApiError(400, 'Only pending milestones can be marked completed');
  }

  milestone.status = 'completed';
  await milestone.save();

  res.status(200).json({ success: true, data: milestone });
});

const payMilestone = asyncHandler(async (req, res) => {
  const milestone = await Milestone.findById(req.params.id);
  if (!milestone) {
    throw new ApiError(404, 'Milestone not found');
  }

  await findOwnedJob(
    milestone.job,
    req.user._id,
    'Forbidden: only the job owner can release milestone payments'
  );

  if (milestone.status !== 'completed') {
    throw new ApiError(400, 'Only completed milestones can be paid');
  }

  milestone.status = 'paid';
  milestone.paidAt = new Date();
  await milestone.save();

  res.status(200).json({ success: true, data: milestone });
});

module.exports = {
  getJobMilestones,
  createMilestone,
  completeMilestone,
  payMilestone,
};
