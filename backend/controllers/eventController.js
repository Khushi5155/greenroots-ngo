const asyncHandler = require('express-async-handler');
const Event        = require('../models/Event');
const User         = require('../models/User');

// @desc   Get all events
// @route  GET /api/events
// @access Public
exports.getEvents = asyncHandler(async (req, res) => {
  const { status, domain, page = 1, limit = 12 } = req.query;
  const query = {};
  if (status) query.status = status;
  if (domain) query.domain = domain;

  const total  = await Event.countDocuments(query);
  const events = await Event.find(query)
    .populate('campaign', 'title')
    .populate('createdBy', 'name')
    .sort('date')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, count: events.length, total, data: events });
});

// @desc   Get single event
// @route  GET /api/events/:id
// @access Public
exports.getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('campaign', 'title domain')
    .populate('createdBy', 'name email')
    .populate('registrations.volunteer', 'name email city');
  if (!event) { res.status(404); throw new Error('Event not found'); }
  res.json({ success: true, data: event });
});

// @desc   Create event
// @route  POST /api/events
// @access Admin
exports.createEvent = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const event = await Event.create(req.body);
  res.status(201).json({ success: true, data: event });
});

// @desc   Update event
// @route  PUT /api/events/:id
// @access Admin
exports.updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  if (!event) { res.status(404); throw new Error('Event not found'); }
  res.json({ success: true, data: event });
});

// @desc   Delete event
// @route  DELETE /api/events/:id
// @access Admin
exports.deleteEvent = asyncHandler(async (req, res) => {
  await Event.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Event deleted' });
});

// @desc   Register volunteer for event
// @route  POST /api/events/:id/register
// @access Private (approved volunteer)
exports.registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) { res.status(404); throw new Error('Event not found'); }

  const alreadyRegistered = event.registrations.some(
    r => r.volunteer.toString() === req.user.id
  );
  if (alreadyRegistered) {
    res.status(400); throw new Error('Already registered for this event');
  }
  if (event.registrations.length >= event.maxAttendees) {
    res.status(400); throw new Error('Event is full');
  }

  event.registrations.push({ volunteer: req.user.id });
  await event.save();

  await User.findByIdAndUpdate(req.user.id, { $inc: { totalEvents: 1 } });

  res.json({ success: true, message: 'Registered successfully' });
});

// @desc   Mark attendance + log hours (admin)
// @route  PUT /api/events/:id/attendance
// @access Admin
exports.markAttendance = asyncHandler(async (req, res) => {
  const { volunteerId, attended, hoursAwarded } = req.body;
  const event = await Event.findById(req.params.id);
  if (!event) { res.status(404); throw new Error('Event not found'); }

  const reg = event.registrations.find(
    r => r.volunteer.toString() === volunteerId
  );
  if (!reg) { res.status(404); throw new Error('Registration not found'); }

  reg.attended     = attended;
  reg.hoursAwarded = hoursAwarded || event.hoursPerAttendee;
  await event.save();

  if (attended) {
    await User.findByIdAndUpdate(volunteerId, {
      $inc: { totalHours: reg.hoursAwarded, impactPoints: reg.hoursAwarded * 10 },
    });
  }

  res.json({ success: true, data: event });
});

// @desc   Submit feedback for event
// @route  PUT /api/events/:id/feedback
// @access Private
exports.submitFeedback = asyncHandler(async (req, res) => {
  const { feedback, rating } = req.body;
  const event = await Event.findById(req.params.id);
  if (!event) { res.status(404); throw new Error('Event not found'); }

  const reg = event.registrations.find(
    r => r.volunteer.toString() === req.user.id
  );
  if (!reg) { res.status(404); throw new Error('You are not registered for this event'); }

  reg.feedback = feedback;
  reg.rating   = rating;
  await event.save();

  res.json({ success: true, message: 'Feedback submitted' });
});
