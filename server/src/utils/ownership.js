const Job = require('../models/Job');
const ApiError = require('./ApiError');

async function findOwnedJob(jobId, userId, message = 'Forbidden: only the job owner can perform this action') {
  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }
  if (job.client.toString() !== userId.toString()) {
    throw new ApiError(403, message);
  }
  return job;
}

module.exports = {
  findOwnedJob,
};
