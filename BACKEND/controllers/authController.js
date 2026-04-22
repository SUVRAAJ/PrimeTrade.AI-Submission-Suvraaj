const User = require('../models/User.models');
const generateToken = require('../utils/generateToken');
const { createError, sendSuccess } = require('../utils/errorHelper');

// @route   POST /api/v1/auth/register
// @access  Public
const register = async (req, res, next) => {
    
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
  return next(createError(400, 'All fields are required'));
}
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(createError(409, 'An account with this email already exists.'));
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id, user.role);

    sendSuccess(res, 201, 'Account created successfully.', {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
  console.error("🔥 REGISTER ERROR FULL:", error);
  console.error("🔥 ERROR MESSAGE:", error.message);
  console.error("🔥 REQUEST BODY:", req.body);

}
  
};

// @route   POST /api/v1/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return next(createError(401, 'Invalid email or password.'));
    }

    const token = generateToken(user._id, user.role);

    sendSuccess(res, 200, 'Login successful.', {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/v1/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    sendSuccess(res, 200, 'User fetched.', {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };