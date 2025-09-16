import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { generateToken, generateOTP } from '../middleware/authMiddleware.js';
import logger from '../utils/logger.js';
import { Op } from 'sequelize';

// @desc    Register a tourist user
// @route   POST /api/v1/auth/register/tourist
// @access  Public
export const registerTourist = asyncHandler(async (req, res) => {
  const { name, email, password, phone, passportId, nationality, dateOfBirth, gender, emergencyContact } = req.body;

  // Validate required fields
  if (!name || !email || !password || !phone || !passportId) {
    res.status(400);
    throw new Error('Please provide all required fields: name, email, password, phone, passportId');
  }

  // Validate email format
  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(email)) {
    res.status(400);
    throw new Error('Please provide a valid email address');
  }

  // Validate phone format (must include country code)
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  if (!phoneRegex.test(phone)) {
    res.status(400);
    throw new Error('Please provide a valid phone number with country code (e.g., +1234567890)');
  }

  // Check if user exists by email or phone
  const userExists = await User.findOne({ 
    where: { 
      [Op.or]: [
        { email },
        { phone }
      ]
    }
  });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email or phone number');
  }

  // Check if passport ID already exists
  const passportExists = await User.findOne({ where: { passportId } });
  if (passportExists) {
    res.status(400);
    throw new Error('User already exists with this passport/ID number');
  }

  // Create user with all provided information
  const user = await User.create({
    name,
    email,
    password,
    phone,
    passportId,
    nationality: nationality || null,
    dateOfBirth: dateOfBirth || null,
    gender: gender || null,
    emergencyContact: emergencyContact ? JSON.stringify(emergencyContact) : null,
    role: 'tourist',
    isVerified: true, // Auto-verify for now
  });

  // Generate token
  const token = generateToken(user.id);

  // Remove password from response
  const userResponse = { ...user.toJSON() };
  delete userResponse.password;

  // Generate tourist ID
  const touristId = `TOUR-${Date.now().toString().slice(-8)}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
  
  // Update user with tourist ID
  user.touristId = touristId;
  await user.save();

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    user: userResponse,
    touristId
  });
});

// @desc    Register an authority/admin user
// @route   POST /api/v1/auth/register/authority
// @access  Private/Admin
export const registerAuthority = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'authority' } = req.body;

  // Check if user exists
  const userExists = await User.findOne({ where: { email } });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role,
    isVerified: true, // Authority users are verified by default
  });

  sendTokenResponse(user, 201, res);
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, phone, password } = req.body;

  // Validate email/phone and password
  if ((!email && !phone) || (email && phone)) {
    res.status(400);
    throw new Error('Please provide either email or phone');
  }

  // Check for user
  let user;
  if (email) {
    user = await User.findOne({ where: { email } });
  } else {
    user = await User.findOne({ where: { phone } });
  }

  if (!user) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  // Check if password matches
  if (!(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  // Check if user is verified
  if (!user.isVerified) {
    res.status(401);
    throw new Error('Please verify your account first');
  }

  // Update last active
  user.lastActive = new Date();
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Request OTP for tourist login/verification
// @route   POST /api/v1/auth/request-otp
// @access  Public
export const requestOtp = asyncHandler(async (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    res.status(400);
    throw new Error('Please provide a phone number');
  }

  // Find or create user
  let user = await User.findOne({ where: { phone } });
  
  if (!user) {
    user = await User.create({
      phone,
      role: 'tourist',
      isVerified: true,
    });
  }

  // Generate and save OTP
  // const otp = user.getResetOtp();
  // await user.save();

  // TODO: Implement SMS service to send OTP
  // logger.info(`OTP for ${phone}: ${otp}`);

  res.status(200).json({
    success: true,
    message: 'OTP functionality is currently disabled. User is auto-verified.',
    userId: user.id,
  });
});

// @desc    Verify OTP
// @route   POST /api/v1/auth/verify-otp
// @access  Public
export const verifyOtp = asyncHandler(async (req, res) => {
  const { userId, otp } = req.body;

  if (!userId || !otp) {
    res.status(400);
    throw new Error('Please provide user ID and OTP');
  }

  // Get user by ID with OTP fields
  const user = await User.findOne({
    where: {
      id: userId,
      otp,
      otpExpire: { [Op.gt]: new Date() },
    },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  // Mark user as verified and clear OTP
  user.isVerified = true;
  user.otp = null;
  user.otpExpire = null;
  user.lastActive = new Date();
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id);
  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Update user details
// @route   PUT /api/v1/auth/updatedetails
// @access  Private
export const updateDetails = asyncHandler(async (req, res) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone,
  };

  const user = await User.findByPk(req.user.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  await user.update(fieldsToUpdate);

  res.status(200).json({
    success: true,
    data: user,
  });
});

// @desc    Update password
// @route   PUT /api/v1/auth/updatepassword
// @access  Private
export const updatePassword = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Check current password
  if (!(await user.matchPassword(req.body.currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Forgot password
// @route   POST /api/v1/auth/forgotpassword
// @access  Public
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email, phone } = req.body;

  if (!email && !phone) {
    res.status(400);
    throw new Error('Please provide either email or phone');
  }

  // Find user by email or phone
  let user;
  if (email) {
    user = await User.findOne({ where: { email } });
  } else {
    user = await User.findOne({ where: { phone } });
  }

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Generate and save OTP
  const otp = user.getResetOtp();
  await user.save();

  // TODO: Implement email/SMS service to send OTP
  logger.info(`Password reset OTP for ${email || phone}: ${otp}`);

  res.status(200).json({
    success: true,
    message: 'OTP sent to your registered email/phone',
    userId: user.id,
  });
});

// @desc    Reset password
// @route   PUT /api/v1/auth/resetpassword/:resettoken
// @access  Public
export const resetPassword = asyncHandler(async (req, res) => {
  const { userId, otp, newPassword } = req.body;

  if (!userId || !otp || !newPassword) {
    res.status(400);
    throw new Error('Please provide user ID, OTP, and new password');
  }

  // Get user by ID with OTP fields
  const user = await User.findOne({
    where: {
      id: userId,
      otp,
      otpExpire: { [Op.gt]: new Date() },
    },
  });

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  // Set new password and clear OTP
  user.password = newPassword;
  user.otp = null;
  user.otpExpire = null;
  await user.save();

  sendTokenResponse(user, 200, res);
});

// @desc    Log user out / clear cookie
// @route   GET /api/v1/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  // In a stateless JWT system, the client should delete the token
  // We can implement token blacklisting here if needed
  
  res.status(200).json({
    success: true,
    data: {},
  });
});

// Helper function to get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = generateToken(user.id);

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  };

  // Remove password from output
  const userResponse = { ...user.toJSON() };
  delete userResponse.password;

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: userResponse,
    });
};
