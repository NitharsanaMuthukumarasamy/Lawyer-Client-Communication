const User = require('../models/User');
const LawyerProfile = require('../models/LawyerProfile');
const Complaint = require('../models/Complaint');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const logAudit = require('../utils/auditLogger');
const { emitNotificationToUser } = require('../services/socketService');

// @desc    Get administrative dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalLawyers = await User.countDocuments({ role: 'lawyer' });
    const pendingLawyers = await LawyerProfile.countDocuments({ verificationStatus: 'pending' });
    const approvedLawyers = await LawyerProfile.countDocuments({ verificationStatus: 'approved' });

    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: { $in: ['submitted', 'responses_pending'] } });
    const activeConsultations = await Complaint.countDocuments({ status: 'in_consultation' });
    const closedComplaints = await Complaint.countDocuments({ status: 'closed' });

    const totalAppointments = await Appointment.countDocuments();
    const confirmedAppointments = await Appointment.countDocuments({ status: 'confirmed' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });

    const recentComplaints = await Complaint.find()
      .populate('client', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        users: { totalUsers, totalClients, totalLawyers },
        lawyers: { pendingLawyers, approvedLawyers },
        complaints: { totalComplaints, pendingComplaints, activeConsultations, closedComplaints },
        appointments: { totalAppointments, confirmedAppointments, completedAppointments },
      },
      recentComplaints,
      recentUsers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get lawyers pending verification
// @route   GET /api/admin/lawyers/pending
// @access  Private (Admin)
exports.getPendingLawyers = async (req, res, next) => {
  try {
    const pendingLawyers = await LawyerProfile.find({ verificationStatus: 'pending' })
      .populate('user', 'name email phone status createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: pendingLawyers.length,
      lawyers: pendingLawyers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a lawyer's Bar verification
// @route   PATCH /api/admin/lawyers/:id/verification
// @access  Private (Admin)
exports.verifyLawyer = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Verification status must be either "approved" or "rejected".',
      });
    }

    const lawyer = await LawyerProfile.findById(req.params.id).populate('user', 'name email phone');

    if (!lawyer) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer profile not found.',
      });
    }

    lawyer.verificationStatus = status;
    lawyer.rejectionReason = status === 'rejected' ? (rejectionReason || 'Documentation could not be verified with Bar Council records.') : '';
    lawyer.verifiedAt = new Date();
    lawyer.verifiedBy = req.user._id;
    await lawyer.save();

    // Notify lawyer
    if (lawyer.user) {
      const isApproved = status === 'approved';
      const notif = await Notification.create({
        user: lawyer.user._id,
        title: isApproved ? 'Bar Verification Approved!' : 'Bar Verification Update',
        message: isApproved
          ? 'Congratulations! Your Bar registration has been verified and approved by the JurisLink administration. You are now eligible to review incoming complaints and accept cases.'
          : `Your verification request was not approved. Reason: ${lawyer.rejectionReason}. You may update your profile details and re-submit.`,
        type: isApproved ? 'verification_approved' : 'verification_rejected',
      });
      emitNotificationToUser(lawyer.user._id, notif);
    }

    await logAudit({
      performedBy: req.user._id,
      action: `LAWYER_VERIFICATION_${status.toUpperCase()}`,
      targetType: 'LawyerProfile',
      targetId: lawyer._id,
      details: { lawyerId: lawyer._id, barNumber: lawyer.barRegistrationNumber, status },
      req,
    });

    res.status(200).json({
      success: true,
      message: `Lawyer profile successfully ${status}.`,
      lawyer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints on platform
// @route   GET /api/admin/complaints
// @access  Private (Admin)
exports.getAllComplaints = async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.legalCategory = category;

    const complaints = await Complaint.find(query)
      .populate('client', 'name email phone')
      .populate({
        path: 'selectedLawyer',
        populate: { path: 'user', select: 'name email phone' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments on platform
// @route   GET /api/admin/appointments
// @access  Private (Admin)
exports.getAllAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .populate('client', 'name email phone')
      .populate({
        path: 'lawyer',
        populate: { path: 'user', select: 'name email phone' },
      })
      .populate('complaint', 'referenceId title legalCategory')
      .sort({ appointmentDate: -1, startTime: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all platform users
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const query = {};

    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend or reactivate user account
// @route   PATCH /api/admin/users/:id/status
// @access  Private (Admin)
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status, suspensionReason } = req.body;

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "active" or "suspended".',
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Protect super admin from self-suspension
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Administrators cannot alter their own active status.',
      });
    }

    user.status = status;
    user.suspensionReason = status === 'suspended' ? (suspensionReason || 'Violation of platform terms of service.') : '';
    await user.save();

    // Notify user
    const notif = await Notification.create({
      user: user._id,
      title: status === 'suspended' ? 'Account Suspended' : 'Account Reactivated',
      message: status === 'suspended'
        ? `Your JurisLink account has been suspended by administration. Reason: ${user.suspensionReason}`
        : 'Your JurisLink account has been reviewed and reactivated. You may now access all features.',
      type: 'account_status',
    });
    emitNotificationToUser(user._id, notif);

    await logAudit({
      performedBy: req.user._id,
      action: `USER_${status.toUpperCase()}`,
      targetType: 'User',
      targetId: user._id,
      details: { email: user.email, status, reason: user.suspensionReason },
      req,
    });

    res.status(200).json({
      success: true,
      message: `User account has been ${status}.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.status,
        suspensionReason: user.suspensionReason,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin)
exports.getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .populate('performedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    next(error);
  }
};
