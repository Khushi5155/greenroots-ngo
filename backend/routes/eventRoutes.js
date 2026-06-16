const express = require('express');
const router  = express.Router();
const { protect, authorize, requireApproved } = require('../middleware/auth');
const {
  getEvents, getEvent, createEvent, updateEvent, deleteEvent,
  registerForEvent, markAttendance, submitFeedback,
} = require('../controllers/eventController');

router.get('/',    getEvents);
router.get('/:id', getEvent);

router.use(protect);
router.post('/:id/register',  requireApproved, registerForEvent);
router.put('/:id/feedback',   requireApproved, submitFeedback);

router.post('/',                 authorize('admin'), createEvent);
router.put('/:id',               authorize('admin'), updateEvent);
router.delete('/:id',            authorize('admin'), deleteEvent);
router.put('/:id/attendance',    authorize('admin'), markAttendance);

module.exports = router;
