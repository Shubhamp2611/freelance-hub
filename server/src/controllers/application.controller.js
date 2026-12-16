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

module.exports = {
  applyToJob,
};
