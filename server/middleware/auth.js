const jwt = require('jsonwebtoken');
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Token missing.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'jurislink_super_secret_jwt_key_2025');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: `Your account has been suspended. Reason: ${user.suspensionReason || 'Contact platform administration.'}`,
      });
    }

    req.user = user;

    // If lawyer, attach lawyer profile
    if (user.role === 'lawyer') {
      const lawyerProfile = await LawyerProfile.findOne({ user: user._id });
      req.lawyerProfile = lawyerProfile;
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Invalid or expired token.',
    });
  }
};

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'unauthenticated'}' is not authorized to access this route.`,
      });
    }
    next();
  };
};

// Ensure lawyer is verified by admin
const requireVerifiedLawyer = (req, res, next) => {
  if (req.user.role !== 'lawyer') {
    return res.status(403).json({
      success: false,
      message: 'Only lawyers can access this resource.',
    });
  }

  if (!req.lawyerProfile || req.lawyerProfile.verificationStatus !== 'approved') {
    return res.status(403).json({
      success: false,
      message: 'Your lawyer profile is currently pending verification or has been rejected. Only approved lawyers can perform this action.',
      verificationStatus: req.lawyerProfile ? req.lawyerProfile.verificationStatus : 'not_found',
    });
  }

  next();
};

module.exports = {
  protect,
  authorize,
  requireVerifiedLawyer,
};
