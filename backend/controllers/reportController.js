const asyncHandler = require('express-async-handler');
const User         = require('../models/User');
const Campaign     = require('../models/Campaign');
const Event        = require('../models/Event');

// CSV helper
const toCSV = (rows, headers) => {
  const escape = v => {
    if (v == null) return '';
    const s = String(v).replace(/"/g, '""');
    return s.includes(',') || s.includes('\n') || s.includes('"') ? `"${s}"` : s;
  };
  const head = headers.map(h => h.label).join(',');
  const body = rows.map(r => headers.map(h => escape(r[h.key])).join(',')).join('\n');
  return `${head}\n${body}`;
};

// @desc   Export volunteer roster as CSV
// @route  GET /api/reports/volunteers
// @access Admin
exports.exportVolunteers = asyncHandler(async (req, res) => {
  const volunteers = await User.find({ role: 'volunteer' })
    .select('name email phone city occupation skills availability status totalHours totalEvents impactPoints createdAt')
    .lean();

  const headers = [
    { label: 'Name',          key: 'name' },
    { label: 'Email',         key: 'email' },
    { label: 'Phone',         key: 'phone' },
    { label: 'City',          key: 'city' },
    { label: 'Occupation',    key: 'occupation' },
    { label: 'Skills',        key: 'skills' },
    { label: 'Availability',  key: 'availability' },
    { label: 'Status',        key: 'status' },
    { label: 'Total Hours',   key: 'totalHours' },
    { label: 'Total Events',  key: 'totalEvents' },
    { label: 'Impact Points', key: 'impactPoints' },
    { label: 'Registered On', key: 'createdAt' },
  ];

  const rows = volunteers.map(v => ({
    ...v,
    skills:       (v.skills || []).join('; '),
    availability: (v.availability || []).join('; '),
    createdAt:    new Date(v.createdAt).toLocaleDateString('en-IN'),
  }));

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="volunteers.csv"');
  res.send(toCSV(rows, headers));
});

// @desc   Export campaigns summary
// @route  GET /api/reports/campaigns
// @access Admin
exports.exportCampaigns = asyncHandler(async (req, res) => {
  const campaigns = await Campaign.find()
    .select('title domain location status totalHours targetHours assignments startDate endDate')
    .lean();

  const headers = [
    { label: 'Title',             key: 'title' },
    { label: 'Domain',            key: 'domain' },
    { label: 'Location',          key: 'location' },
    { label: 'Status',            key: 'status' },
    { label: 'Total Hours',       key: 'totalHours' },
    { label: 'Target Hours',      key: 'targetHours' },
    { label: 'Volunteers Count',  key: 'volunteerCount' },
    { label: 'Start Date',        key: 'startDate' },
    { label: 'End Date',          key: 'endDate' },
  ];

  const rows = campaigns.map(c => ({
    ...c,
    volunteerCount: (c.assignments || []).filter(a => a.status === 'active').length,
    startDate: c.startDate ? new Date(c.startDate).toLocaleDateString('en-IN') : '',
    endDate:   c.endDate   ? new Date(c.endDate).toLocaleDateString('en-IN')   : '',
  }));

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="campaigns.csv"');
  res.send(toCSV(rows, headers));
});

// @desc   Monthly impact summary (JSON for PDF generation on frontend)
// @route  GET /api/reports/monthly-impact
// @access Admin
exports.monthlyImpact = asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query;

  const startDate = new Date(year, month - 1, 1);
  const endDate   = new Date(year, month, 0, 23, 59, 59);

  const [newVolunteers, newEvents, hoursAgg] = await Promise.all([
    User.countDocuments({ role: 'volunteer', createdAt: { $gte: startDate, $lte: endDate } }),
    Event.countDocuments({ date: { $gte: startDate, $lte: endDate } }),
    Event.aggregate([
      { $match: { date: { $gte: startDate, $lte: endDate } } },
      { $unwind: '$registrations' },
      { $match: { 'registrations.attended': true } },
      { $group: { _id: null, hours: { $sum: '$registrations.hoursAwarded' } } },
    ]),
  ]);

  const topCampaigns = await Campaign.find({ status: 'active' })
    .select('title domain totalHours assignments')
    .sort('-totalHours')
    .limit(5)
    .lean();

  res.json({
    success: true,
    data: {
      period: { year: Number(year), month: Number(month) },
      newVolunteers,
      newEvents,
      hoursServed: hoursAgg[0]?.hours || 0,
      topCampaigns: topCampaigns.map(c => ({
        title: c.title,
        domain: c.domain,
        hours: c.totalHours,
        volunteers: (c.assignments || []).length,
      })),
    },
  });
});
