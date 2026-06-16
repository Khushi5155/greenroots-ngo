// routes/authRoutes.js
const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const { upload }  = require('../config/cloudinary');
const {
  register, login, getMe, updateProfile,
  uploadResume, forgotPassword, resetPassword,
} = require('../controllers/authController');

router.post('/register',         register);
router.post('/login',            login);
router.get('/me',                protect, getMe);
router.put('/me',                protect, updateProfile);
router.put('/resume',            protect, upload.single('resume'), uploadResume);
router.post('/forgot-password',  forgotPassword);
router.put('/reset-password/:token', resetPassword);

module.exports = router;
