const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/jwt');

const sanitizeUser = (user) => ({
  _id: user._id,
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body;

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return next(new AppError('Passwords do not match.', 400));
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  // Always force role to 'customer' on public registration
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'customer',
  });

  const token = signToken({ id: user._id, role: user.role });

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const token = signToken({ id: user._id, role: user.role });

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      user: sanitizeUser(user),
    },
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
    },
  });
});
