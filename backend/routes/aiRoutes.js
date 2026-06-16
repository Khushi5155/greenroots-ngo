const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { matchVolunteer, generateCampaignDescription } = require('../controllers/aiController');

router.use(protect);
router.post('/match',                matchVolunteer);
router.post('/campaign-description', authorize('admin'), generateCampaignDescription);

module.exports = router;
