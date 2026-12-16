const express = require('express');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { updateApplicationStatusSchema } = require('../validators/application.schema');
const {
  getMyApplications,
  updateApplicationStatus,
} = require('../controllers/application.controller');

const router = express.Router();

router.get('/mine', auth, requireRole('freelancer'), getMyApplications);
router.patch(
  '/:id/status',
  auth,
  requireRole('client'),
  validate(updateApplicationStatusSchema),
  updateApplicationStatus
);

module.exports = router;
