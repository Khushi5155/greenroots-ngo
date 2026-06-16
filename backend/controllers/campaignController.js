const asyncHandler = require('express-async-handler');
const Campaign     = require('../models/Campaign');
const User         = require('../models/User');
const Certificate  = require('../models/Certificate');

// @desc   Get all campaigns
// @route  GET /api/campaigns
// @access Public
exports.getCampaigns = asyncHandler(async (req, res) => {
  const { status, domain, page = 1, limit = 12 } = req.query;
  const query = {};
  if (status) query.status = status;
  if (domain) query.domain = domain;

  const total = await Campaign.countDocuments(query);
  const campaigns = await Campaign.find(query)
    .populate('createdBy', 'name')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, count: campaigns.length, total, data: campaigns });
});

// @desc   Get single campaign
// @route  GET /api/campaigns/:id
// @access Public
exports.getCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('assignments.volunteer', 'name email skills city');

  if (!campaign) { res.status(404); throw new Error('Campaign not found'); }
  res.json({ success: true, data: campaign });
});

// @desc   Create campaign
// @route  POST /api/campaigns
// @access Admin
exports.createCampaign = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const campaign = await Campaign.create(req.body);
  res.status(201).json({ success: true, data: campaign });
});

// @desc   Update campaign
// @route  PUT /api/campaigns/:id
// @access Admin
exports.updateCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  if (!campaign) { res.status(404); throw new Error('Campaign not found'); }
  res.json({ success: true, data: campaign });
});

// @desc   Delete campaign
// @route  DELETE /api/campaigns/:id
// @access Admin
exports.deleteCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findByIdAndDelete(req.params.id);
  if (!campaign) { res.status(404); throw new Error('Campaign not found'); }
  res.json({ success: true, message: 'Campaign deleted' });
});

// @desc   Assign volunteer to campaign
// @route  POST /api/campaigns/:id/assign
// @access Admin
exports.assignVolunteer = asyncHandler(async (req, res) => {
  const { volunteerId, role, startDate } = req.body;
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) { res.status(404); throw new Error('Campaign not found'); }

  // Check if already assigned
  const alreadyAssigned = campaign.assignments.some(
    a => a.volunteer.toString() === volunteerId && a.status === 'active'
  );
  if (alreadyAssigned) {
    res.status(400); throw new Error('Volunteer is already assigned to this campaign');
  }

  campaign.assignments.push({ volunteer: volunteerId, role, assignedBy: req.user.id });
  await campaign.save();

  const populated = await campaign.populate('assignments.volunteer', 'name email');
  res.json({ success: true, data: populated });
});

// @desc   Log hours for an assignment
// @route  PUT /api/campaigns/:id/log-hours
// @access Admin
exports.logHours = asyncHandler(async (req, res) => {
  const { volunteerId, hours } = req.body;
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) { res.status(404); throw new Error('Campaign not found'); }

  const assignment = campaign.assignments.find(
    a => a.volunteer.toString() === volunteerId && a.status === 'active'
  );
  if (!assignment) { res.status(404); throw new Error('Assignment not found'); }

  assignment.hoursLogged += hours;
  campaign.totalHours    += hours;
  await campaign.save();

  // Update volunteer's total hours and impact points
  await User.findByIdAndUpdate(volunteerId, {
    $inc: { totalHours: hours, impactPoints: hours * 10 },
  });

  res.json({ success: true, data: campaign });
});

// @desc   Issue certificate for campaign completion
// @route  POST /api/campaigns/:id/issue-certificate
// @access Admin
exports.issueCertificate = asyncHandler(async (req, res) => {
  const { volunteerId, type, title } = req.body;
  const campaign = await Campaign.findById(req.params.id);
  const assignment = campaign.assignments.find(
    a => a.volunteer.toString() === volunteerId
  );

  const cert = await Certificate.create({
    volunteer:    volunteerId,
    campaign:     req.params.id,
    title:        title || `Certificate of ${type}`,
    hoursAwarded: assignment?.hoursLogged || 0,
    issuedBy:     req.user.id,
    type,
  });

  // Mark assignment complete
  if (assignment) { assignment.status = 'completed'; await campaign.save(); }
  await User.findByIdAndUpdate(volunteerId, { $inc: { totalCertificates: 1 } });

  res.status(201).json({ success: true, data: cert });
});
