const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { exportVolunteers, exportCampaigns, monthlyImpact } = require('../controllers/reportController');

router.use(protect, authorize('admin'));
router.get('/volunteers',     exportVolunteers);
router.get('/campaigns',      exportCampaigns);
router.get('/monthly-impact', monthlyImpact);

module.exports = router;
