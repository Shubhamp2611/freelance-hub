const express = require('express');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const {
  createJobSchema,
  updateJobSchema,
  jobIdParamSchema,
  listJobsSchema,
} = require('../validators/job.schema');
const { applyToJobSchema } = require('../validators/application.schema');
const { createMilestoneSchema } = require('../validators/milestone.schema');
const {
  listJobs,
  getMyJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/job.controller');
const { applyToJob, getJobApplications } = require('../controllers/application.controller');
const { getJobMilestones, createMilestone } = require('../controllers/milestone.controller');

const router = express.Router();

router.get('/', validate(listJobsSchema), listJobs);
router.get('/mine', auth, requireRole('client'), getMyJobs);
router.get('/:id', validate(jobIdParamSchema), getJob);
router.post('/', auth, requireRole('client'), validate(createJobSchema), createJob);
router.put('/:id', auth, requireRole('client'), validate(updateJobSchema), updateJob);
router.delete('/:id', auth, requireRole('client'), validate(jobIdParamSchema), deleteJob);
router.post('/:id/applications', auth, requireRole('freelancer'), validate(applyToJobSchema), applyToJob);
router.get('/:id/applications', auth, requireRole('client'), validate(jobIdParamSchema), getJobApplications);
router.get('/:id/milestones', auth, validate(jobIdParamSchema), getJobMilestones);
router.post('/:id/milestones', auth, requireRole('client'), validate(createMilestoneSchema), createMilestone);

module.exports = router;
