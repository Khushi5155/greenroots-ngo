const asyncHandler  = require('express-async-handler');
const User          = require('../models/User');
const Certificate   = require('../models/Certificate');
const Event         = require('../models/Event');
const sendEmail     = require('../utils/sendEmail');

exports.getVolunteers = asyncHandler(async (req, res) => {
  const { status, skills, city, page = 1, limit = 20, search } = req.query;
  const query = { role: 'volunteer' };
  if (status) query.status = status;
  if (city)   query.city   = new RegExp(city, 'i');
  if (skills) query.skills = { $in: skills.split(',') };
  if (search) query.$or    = [
    { name:  new RegExp(search, 'i') },
    { email: new RegExp(search, 'i') },
  ];
  const total = await User.countDocuments(query);
  const volunteers = await User.find(query)
    .select('-password')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));
  res.json({ success: true, count: volunteers.length, total, pages: Math.ceil(total / limit), data: volunteers });
});

exports.getVolunteer = asyncHandler(async (req, res) => {
  const volunteer = await User.findById(req.params.id).select('-password');
  if (!volunteer || volunteer.role !== 'volunteer') { res.status(404); throw new Error('Volunteer not found'); }
  res.json({ success: true, data: volunteer });
});

// ✅ FIXED: email is fire-and-forget, never crashes the response
exports.approveVolunteer = asyncHandler(async (req, res) => {
  const volunteer = await User.findByIdAndUpdate(
    req.params.id,
    { status: 'approved', approvedAt: Date.now(), approvedBy: req.user.id },
    { new: true }
  );
  if (!volunteer) { res.status(404); throw new Error('Volunteer not found'); }

  sendEmail({
    to: volunteer.email,
    subject: 'GreenRoots — Application approved!',
    html: `<h2>Welcome ${volunteer.name}!</h2><p>Your volunteer application has been approved.</p>`,
  }).catch(err => console.warn('Email skipped (SMTP not set):', err.message));

  res.json({ success: true, data: volunteer });
});

exports.rejectVolunteer = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const volunteer = await User.findByIdAndUpdate(
    req.params.id,
    { status: 'rejected', rejectionReason: reason },
    { new: true }
  );
  if (!volunteer) { res.status(404); throw new Error('Volunteer not found'); }

  sendEmail({
    to: volunteer.email,
    subject: 'GreenRoots — Application update',
    html: `<p>Hi ${volunteer.name}, your application was not approved. ${reason ? `Reason: ${reason}` : ''}</p>`,
  }).catch(err => console.warn('Email skipped:', err.message));

  res.json({ success: true, data: volunteer });
});

exports.getMyCertificates = asyncHandler(async (req, res) => {
  const certs = await Certificate.find({ volunteer: req.user.id })
    .populate('campaign', 'title domain')
    .populate('event', 'title date')
    .sort('-issuedAt');
  res.json({ success: true, data: certs });
});

exports.getMyEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({ 'registrations.volunteer': req.user.id })
    .populate('campaign', 'title')
    .sort('-date');
  res.json({ success: true, data: events });
});

exports.getMyStats = asyncHandler(async (req, res) => {
  const user  = await User.findById(req.user.id).select('totalHours totalEvents impactPoints');
  const certs = await Certificate.countDocuments({ volunteer: req.user.id });
  res.json({ success: true, data: { ...user.toObject(), totalCertificates: certs } });
});

exports.bulkSuspend = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  await User.updateMany({ _id: { $in: ids } }, { status: 'suspended' });
  res.json({ success: true, message: `${ids.length} volunteers suspended` });
});
