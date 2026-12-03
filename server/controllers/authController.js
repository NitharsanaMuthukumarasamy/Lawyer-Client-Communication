const jwt = require('jsonwebtoken');
const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const Notification = require('../models/Notification');
const logAudit = require('../utils/auditLogger');
const { emitNotificationToUser } = require('../services/socketService');

// Helper to generate JWT token
const sendTokenResponse = (user, statusCode, res, lawyerProfile = null) => {
  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'jurislink_super_secret_jwt_key_2025',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
    },
    lawyerProfile: lawyerProfile || undefined,
  });
};

// @desc    Register a new user (Client or Lawyer)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      confirmPassword,
      role,
      // Lawyer specific fields
      barRegistrationNumber,
      qualifications,
      specialization,
      yearsOfExperience,
      city,
      state,
      consultationFee,
      bio,
    } = req.body;

    // Validate passwords match
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    // Disallow public registration as admin
    const assignedRole = role === 'lawyer' ? 'lawyer' : 'client';

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: assignedRole,
    });

    let lawyerProfile = null;

    if (assignedRole === 'lawyer') {
      // Validate lawyer specific fields
      if (!barRegistrationNumber || !qualifications || !specialization || yearsOfExperience === undefined || !city || !state || consultationFee === undefined || !bio) {
        // Rollback user creation
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({
          success: false,
          message: 'Please provide all required lawyer profile details: Bar registration, qualifications, specialization, experience, city, state, consultation fee, and bio.',
        });
      }

      // Check duplicate bar registration number
      const existingBar = await LawyerProfile.findOne({ barRegistrationNumber });
      if (existingBar) {
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({
          success: false,
          message: 'A lawyer profile with this Bar Registration Number already exists.',
        });
      }

      lawyerProfile = await LawyerProfile.create({
        user: user._id,
        barRegistrationNumber,
        qualifications,
        specialization,
        yearsOfExperience: Number(yearsOfExperience),
        location: { city, state },
        consultationFee: Number(consultationFee),
        bio,
        verificationStatus: 'pending',
      });

      // Create notification for admin regarding pending verification
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        const notif = await Notification.create({
          user: admin._id,
          title: 'New Lawyer Registration Awaiting Verification',
          message: `Advocate ${name} (${barRegistrationNumber}) registered and requires Bar verification approval.`,
          type: 'system',
          data: { lawyerId: lawyerProfile._id, userId: user._id },
        });
        emitNotificationToUser(admin._id, notif);
      }

      // Also notify lawyer that account is pending verification
      await Notification.create({
        user: user._id,
        title: 'Registration Received - Pending Bar Verification',
        message: 'Your lawyer profile was registered successfully. An administrator will verify your credentials before you can respond to client complaints.',
        type: 'verification_approved',
      });
    } else {
      // Welcome notification for client
      await Notification.create({
        user: user._id,
        title: 'Welcome to JurisLink',
        message: 'Your client account is ready. You can now submit legal complaints, consult our AI assistant, and receive responses from verified advocates.',
        type: 'system',
      });
    }

    await logAudit({
      performedBy: user._id,
      action: 'USER_REGISTERED',
      targetType: 'User',
      targetId: user._id,
      details: { role: user.role, email: user.email },
      req,
    });

    sendTokenResponse(user, 201, res, lawyerProfile);
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: `Your account has been suspended. Reason: ${user.suspensionReason || 'Contact platform administration.'}`,
      });
    }

    let lawyerProfile = null;
    if (user.role === 'lawyer') {
      lawyerProfile = await LawyerProfile.findOne({ user: user._id });
    }

    await logAudit({
      performedBy: user._id,
      action: 'USER_LOGIN',
      targetType: 'User',
      targetId: user._id,
      details: { role: user.role },
      req,
    });

    sendTokenResponse(user, 200, res, lawyerProfile);
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let lawyerProfile = null;

    if (user.role === 'lawyer') {
      lawyerProfile = await LawyerProfile.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      user,
      lawyerProfile: lawyerProfile || undefined,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile & password
// @route   PATCH /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    if (name) user.name = name;
    if (phone) user.phone = phone;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is required to set a new password.',
        });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.',
        });
      }
      user.password = newPassword;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
