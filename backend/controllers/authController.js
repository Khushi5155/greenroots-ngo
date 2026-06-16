const asyncHandler = require('express-async-handler');
const crypto       = require('crypto');
const User         = require('../models/User');
const sendEmail    = require('../utils/sendEmail');

// Helper: send token response
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  user.password = undefined;
  res.status(statusCode).json({ success: true, token, data: user });
};

// @desc   Register volunteer
// @route  POST /api/auth/register
// @access Public
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, city, occupation,
          skills, availability, interests, motivation } = req.body;

  const user = await User.create({
    name, email, password, phone, city, occupation,
    skills, availability, interests, motivation,
    role: 'volunteer',
    status: 'pending',
  });

  // Notify admins (fire and forget)
  sendEmail({
    to: process.env.FROM_EMAIL,
    subject: `New volunteer registration: ${name}`,
    html: `<p><strong>${name}</strong> (${email}) has registered as a volunteer. Please review and approve.</p>`,
  }).catch(console.error);

  sendTokenResponse(user, 201, res);
});

// @desc   Login
// @route  POST /api/auth/login
// @access Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
});

// @desc   Get current user
// @route  GET /api/auth/me
// @access Private
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ success: true, data: user });
});

// @desc   Update profile
// @route  PUT /api/auth/me
// @access Private
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'city', 'occupation', 'skills',
                   'availability', 'interests', 'motivation'];
  const update  = {};
  allowed.forEach(f => { if (req.body[f] !== undefined) update[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user.id, update, {
    new: true, runValidators: true,
  });
  res.json({ success: true, data: user });
});

// @desc   Upload resume
// @route  PUT /api/auth/resume
// @access Private
exports.uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a file');
  }
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { resumeUrl: req.file.path, resumePublicId: req.file.filename },
    { new: true }
  );
  res.json({ success: true, data: { resumeUrl: user.resumeUrl } });
});

// @desc   Forgot password
// @route  POST /api/auth/forgot-password
// @access Public
exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    res.status(404);
    throw new Error('No account with that email found');
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'GreenRoots — Password Reset',
    html: `<p>You requested a password reset. <a href="${resetUrl}">Click here to reset</a>. This link expires in 10 minutes.</p>`,
  });

  res.json({ success: true, message: 'Password reset email sent' });
});

// @desc   Reset password
// @route  PUT /api/auth/reset-password/:token
// @access Public
exports.resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired reset token');
  }

  user.password            = req.body.password;
  user.resetPasswordToken  = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
});
