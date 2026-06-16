// routes/analyticsRoutes.js
const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getOverview, volunteersByMonth, hoursByCampaign,
  domainEngagement, topVolunteers, volunteersByLocation, eventsByMonth,
} = require('../controllers/analyticsController');

router.use(protect, authorize('admin'));
router.get('/overview',             getOverview);
router.get('/volunteers-by-month',  volunteersByMonth);
router.get('/hours-by-campaign',    hoursByCampaign);
router.get('/domain-engagement',    domainEngagement);
router.get('/top-volunteers',       topVolunteers);
router.get('/volunteers-by-location', volunteersByLocation);
router.get('/events-by-month',      eventsByMonth);

module.exports = router;

// ─────────────────────────────────────────────────────────────────────────────

// routes/aiRoutes.js — save as separate file if preferred, combined here for brevity
const aiRouter  = express.Router();
const { matchVolunteer, generateCampaignDescription } = require('../controllers/aiController');

aiRouter.use(protect);
aiRouter.post('/match',                matchVolunteer);
aiRouter.post('/campaign-description', authorize('admin'), generateCampaignDescription);

// routes/reportRoutes.js
const reportRouter = express.Router();
const { exportVolunteers, exportCampaigns, monthlyImpact } = require('../controllers/reportController');

reportRouter.use(protect, authorize('admin'));
reportRouter.get('/volunteers',     exportVolunteers);
reportRouter.get('/campaigns',      exportCampaigns);
reportRouter.get('/monthly-impact', monthlyImpact);

// Export all three — server.js already imports them separately
module.exports        = router;        // analytics (default export)
module.exports.ai     = aiRouter;
module.exports.reports = reportRouter;
