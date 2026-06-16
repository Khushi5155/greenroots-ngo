// routes/campaignRoutes.js
const express = require('express');
const router  = express.Router();
const { protect, authorize, requireApproved } = require('../middleware/auth');
const {
  getCampaigns, getCampaign, createCampaign, updateCampaign,
  deleteCampaign, assignVolunteer, logHours, issueCertificate,
} = require('../controllers/campaignController');

router.get('/',    getCampaigns);
router.get('/:id', getCampaign);

router.use(protect);
router.post('/',                    authorize('admin'), createCampaign);
router.put('/:id',                  authorize('admin'), updateCampaign);
router.delete('/:id',               authorize('admin'), deleteCampaign);
router.post('/:id/assign',          authorize('admin'), assignVolunteer);
router.put('/:id/log-hours',        authorize('admin'), logHours);
router.post('/:id/issue-certificate', authorize('admin'), issueCertificate);

module.exports = router;
