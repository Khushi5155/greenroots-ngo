const express = require('express');
const router  = express.Router();
const { protect, authorize, requireApproved } = require('../middleware/auth');
const {
  getVolunteers, getVolunteer, approveVolunteer, rejectVolunteer,
  getMyCertificates, getMyEvents, getMyStats, bulkSuspend,
} = require('../controllers/volunteerController');

router.use(protect);

router.get('/stats',        getMyStats);
router.get('/certificates', getMyCertificates);
router.get('/events',       requireApproved, getMyEvents);

router.get('/',             authorize('admin'), getVolunteers);
router.get('/:id',          authorize('admin'), getVolunteer);
router.put('/:id/approve',  authorize('admin'), approveVolunteer);
router.put('/:id/reject',   authorize('admin'), rejectVolunteer);
router.put('/bulk-suspend', authorize('admin'), bulkSuspend);

module.exports = router;
