const asyncHandler = require('express-async-handler');
const User         = require('../models/User');
const Campaign     = require('../models/Campaign');
const Event        = require('../models/Event');
const Certificate  = require('../models/Certificate');

exports.getOverview = asyncHandler(async (req, res) => {
  const [totalVolunteers, approvedVolunteers, pendingVolunteers,
         totalCampaigns, activeCampaigns, totalEvents, totalCertificates] = await Promise.all([
    User.countDocuments({ role: 'volunteer' }),
    User.countDocuments({ role: 'volunteer', status: 'approved' }),
    User.countDocuments({ role: 'volunteer', status: 'pending' }),
    Campaign.countDocuments(),
    Campaign.countDocuments({ status: 'active' }),
    Event.countDocuments(),
    Certificate.countDocuments(),
  ]);
  const hoursAgg = await User.aggregate([
    { $match: { role: 'volunteer' } },
    { $group: { _id: null, total: { $sum: '$totalHours' } } },
  ]);
  const totalHours = hoursAgg[0]?.total || 0;
  const ratingAgg = await Event.aggregate([
    { $unwind: '$registrations' },
    { $match: { 'registrations.rating': { $exists: true, $ne: null } } },
    { $group: { _id: null, avg: { $avg: '$registrations.rating' } } },
  ]);
  const avgRating = ratingAgg[0]?.avg ? ratingAgg[0].avg.toFixed(1) : 'N/A';
  res.json({ success: true, data: {
    totalVolunteers, approvedVolunteers, pendingVolunteers,
    totalCampaigns, activeCampaigns, totalEvents,
    totalCertificates, totalHours, avgRating,
  }});
});

exports.volunteersByMonth = asyncHandler(async (req, res) => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);
  const data = await User.aggregate([
    { $match: { role: 'volunteer', createdAt: { $gte: twelveMonthsAgo } } },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);
  res.json({ success: true, data });
});

// ✅ FIXED: uses $ifNull so missing totalHours doesn't crash
exports.hoursByCampaign = asyncHandler(async (req, res) => {
  const data = await Campaign.aggregate([
    { $match: { status: { $in: ['active', 'completed', 'draft'] } } },
    { $project: {
        title: 1,
        domain: 1,
        targetHours: { $ifNull: ['$targetHours', 0] },
        totalHours:  { $ifNull: ['$totalHours',  0] },
    }},
    { $sort: { totalHours: -1 } },
    { $limit: 10 },
  ]);
  res.json({ success: true, data });
});

exports.domainEngagement = asyncHandler(async (req, res) => {
  const data = await Campaign.aggregate([
    { $group: {
        _id: '$domain',
        campaigns:   { $sum: 1 },
        totalHours:  { $sum: { $ifNull: ['$totalHours', 0] } },
        volunteers:  { $sum: { $size: { $ifNull: ['$assignments', []] } } },
    }},
    { $sort: { volunteers: -1 } },
  ]);
  res.json({ success: true, data });
});

exports.topVolunteers = asyncHandler(async (req, res) => {
  const data = await User.find({ role: 'volunteer', status: 'approved' })
    .select('name city totalHours totalEvents impactPoints')
    .sort('-totalHours')
    .limit(10);
  res.json({ success: true, data });
});

exports.volunteersByLocation = asyncHandler(async (req, res) => {
  const data = await User.aggregate([
    { $match: { role: 'volunteer', status: 'approved', city: { $exists: true, $ne: '' } } },
    { $group: { _id: '$city', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);
  res.json({ success: true, data });
});

exports.eventsByMonth = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  const data = await Event.aggregate([
    { $match: { date: { $gte: sixMonthsAgo } } },
    { $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' } },
        events: { $sum: 1 },
        totalRegistrations: { $sum: { $size: { $ifNull: ['$registrations', []] } } },
    }},
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);
  res.json({ success: true, data });
});
