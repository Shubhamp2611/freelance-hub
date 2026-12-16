const express = require('express');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { milestoneIdParamSchema } = require('../validators/milestone.schema');
const { completeMilestone, payMilestone } = require('../controllers/milestone.controller');

const router = express.Router();

router.patch(
  '/:id/complete',
  auth,
  requireRole('freelancer'),
  validate(milestoneIdParamSchema),
  completeMilestone
);
router.patch(
  '/:id/pay',
  auth,
  requireRole('client'),
  validate(milestoneIdParamSchema),
  payMilestone
);

module.exports = router;
