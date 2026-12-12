const LawyerProfile = require('../models/LawyerProfile');
const Complaint = require('../models/Complaint');
const CaseResponse = require('../models/CaseResponse');
const Notification = require('../models/Notification');
const AvailabilitySlot = require('../models/AvailabilitySlot');
const logAudit = require('../utils/auditLogger');
const { emitNotificationToUser } = require('../services/socketService');

// @desc    Get incoming complaints for verified lawyer
// @route   GET /api/lawyer/complaints
// @access  Private (Verified Lawyer)
exports.getIncomingComplaints = async (req, res, next) => {
  try {
    const lawyer = req.lawyerProfile;

    if (!lawyer) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer profile not found.',
      });
    }

    // Find complaint IDs this lawyer has already responded to
    const existingResponses = await CaseResponse.find({ lawyer: lawyer._id }).select('complaint status');
    const respondedComplaintIds = existingResponses.map((r) => r.complaint);

    // Query active complaints matching specialization or general category that the lawyer hasn't responded to yet
    const incomingComplaints = await Complaint.find({
      _id: { $nin: respondedComplaintIds },
      status: { $in: ['submitted', 'responses_pending'] },
      $or: [
        { legalCategory: lawyer.specialization },
        { legalCategory: 'Other' },
        { state: lawyer.location.state },
      ],
    })
      .select('referenceId title legalCategory description city state urgency createdAt status responseCount supportingDocuments')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incomingComplaints.length,
      complaints: incomingComplaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lawyer accepts or rejects a complaint
// @route   POST /api/complaints/:id/responses
// @access  Private (Verified Lawyer)
exports.respondToComplaint = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const complaint = await Complaint.findById(req.params.id).populate('client', 'name email phone');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "accepted" or "rejected".',
      });
    }

    const lawyer = req.lawyerProfile;

    // Check for existing response - PREVENT DUPLICATES
    const existing = await CaseResponse.findOne({
      complaint: complaint._id,
      lawyer: lawyer._id,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `You have already ${existing.status} this complaint. Duplicate responses are not permitted.`,
      });
    }

    // Create case response
    const caseResponse = await CaseResponse.create({
      complaint: complaint._id,
      lawyer: lawyer._id,
      status,
      note: note || '',
      respondedAt: new Date(),
    });

    // Update complaint response count
    complaint.responseCount = (complaint.responseCount || 0) + 1;
    if (status === 'accepted' && complaint.status === 'submitted') {
      complaint.status = 'responses_pending';
    }
    await complaint.save();

    // If accepted, notify the client
    if (status === 'accepted' && complaint.client) {
      const notif = await Notification.create({
        user: complaint.client._id,
        title: 'New Lawyer Response Received!',
        message: `Advocate ${req.user.name} (${lawyer.specialization}, ${lawyer.yearsOfExperience} yrs exp) has accepted your complaint "${complaint.title}". Compare lawyers and book a consultation in your dashboard.`,
        type: 'lawyer_accepted',
        data: { complaintId: complaint._id, lawyerId: lawyer._id, referenceId: complaint.referenceId },
      });
      emitNotificationToUser(complaint.client._id, notif);
    }

    await logAudit({
      performedBy: req.user._id,
      action: `LAWYER_${status.toUpperCase()}_COMPLAINT`,
      targetType: 'Complaint',
      targetId: complaint._id,
      details: { lawyerId: lawyer._id, status, referenceId: complaint.referenceId },
      req,
    });

    res.status(201).json({
      success: true,
      message: `You have successfully ${status} this complaint.`,
      caseResponse,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get cases accepted by the logged-in lawyer
// @route   GET /api/lawyer/cases
// @access  Private (Verified Lawyer)
exports.getAcceptedCases = async (req, res, next) => {
  try {
    const lawyer = req.lawyerProfile;

    const acceptedResponses = await CaseResponse.find({
      lawyer: lawyer._id,
      status: 'accepted',
    }).populate({
      path: 'complaint',
      populate: { path: 'client', select: 'name email phone' },
    }).sort({ respondedAt: -1 });

    const cases = acceptedResponses
      .filter((r) => r.complaint)
      .map((r) => ({
        ...r.complaint.toObject(),
        myResponseNote: r.note,
        myRespondedAt: r.respondedAt,
        isSelectedByClient:
          r.complaint.selectedLawyer &&
          r.complaint.selectedLawyer.toString() === lawyer._id.toString(),
      }));

    res.status(200).json({
      success: true,
      count: cases.length,
      cases,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current lawyer's full profile
// @route   GET /api/lawyer/profile
// @access  Private (Lawyer)
exports.getLawyerProfile = async (req, res, next) => {
  try {
    const profile = await LawyerProfile.findOne({ user: req.user._id }).populate('user', 'name email phone');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer profile not found.',
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lawyer profile
// @route   PATCH /api/lawyer/profile
// @access  Private (Lawyer)
exports.updateLawyerProfile = async (req, res, next) => {
  try {
    let profile = await LawyerProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer profile not found.',
      });
    }

    const { qualifications, specialization, yearsOfExperience, city, state, consultationFee, bio, profilePhoto, isAvailable } = req.body;

    if (qualifications) profile.qualifications = qualifications;
    if (specialization) profile.specialization = specialization;
    if (yearsOfExperience !== undefined) profile.yearsOfExperience = Number(yearsOfExperience);
    if (city || state) {
      profile.location = {
        city: city || profile.location.city,
        state: state || profile.location.state,
      };
    }
    if (consultationFee !== undefined) profile.consultationFee = Number(consultationFee);
    if (bio) profile.bio = bio;
    if (profilePhoto) profile.profilePhoto = profilePhoto;
    if (isAvailable !== undefined) profile.isAvailable = Boolean(isAvailable);

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Lawyer profile updated successfully.',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all approved lawyers (Public browse & filter)
// @route   GET /api/lawyers
// @access  Public
exports.getAllApprovedLawyers = async (req, res, next) => {
  try {
    const { specialization, minExp, maxFee, location, search } = req.query;

    const query = { verificationStatus: 'approved' };

    if (specialization && specialization !== 'All') {
      query.specialization = specialization;
    }

    if (minExp) {
      query.yearsOfExperience = { $gte: Number(minExp) };
    }

    if (maxFee) {
      query.consultationFee = { ...query.consultationFee, $lte: Number(maxFee) };
    }

    if (location) {
      query.$or = [
        { 'location.city': { $regex: location, $options: 'i' } },
        { 'location.state': { $regex: location, $options: 'i' } },
      ];
    }

    let lawyers = await LawyerProfile.find(query)
      .populate('user', 'name email phone')
      .sort({ yearsOfExperience: -1 });

    // Client-side text search on name or bio if search parameter present
    if (search) {
      const s = search.toLowerCase();
      lawyers = lawyers.filter(
        (l) =>
          (l.user?.name && l.user.name.toLowerCase().includes(s)) ||
          (l.bio && l.bio.toLowerCase().includes(s)) ||
          (l.specialization && l.specialization.toLowerCase().includes(s))
      );
    }

    // Attach availability slots count
    const enrichedLawyers = [];
    for (const lawyer of lawyers) {
      const availableSlotsCount = await AvailabilitySlot.countDocuments({
        lawyer: lawyer._id,
        isBooked: false,
        date: { $gte: new Date().toISOString().slice(0, 10) },
      });

      enrichedLawyers.push({
        _id: lawyer._id,
        name: lawyer.user?.name || 'Advocate',
        barRegistrationNumber: lawyer.barRegistrationNumber,
        qualifications: lawyer.qualifications,
        specialization: lawyer.specialization,
        yearsOfExperience: lawyer.yearsOfExperience,
        location: lawyer.location,
        consultationFee: lawyer.consultationFee,
        bio: lawyer.bio,
        profilePhoto: lawyer.profilePhoto,
        verificationStatus: lawyer.verificationStatus,
        isAvailable: lawyer.isAvailable,
        availableSlotsCount,
      });
    }

    res.status(200).json({
      success: true,
      count: enrichedLawyers.length,
      lawyers: enrichedLawyers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single approved lawyer details (Public)
// @route   GET /api/lawyers/:id
// @access  Public
exports.getLawyerById = async (req, res, next) => {
  try {
    const lawyer = await LawyerProfile.findById(req.params.id).populate('user', 'name email phone');

    if (!lawyer) {
      return res.status(404).json({
        success: false,
        message: 'Lawyer not found.',
      });
    }

    const availableSlots = await AvailabilitySlot.find({
      lawyer: lawyer._id,
      isBooked: false,
      date: { $gte: new Date().toISOString().slice(0, 10) },
    }).sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      lawyer: {
        _id: lawyer._id,
        name: lawyer.user?.name || 'Advocate',
        qualifications: lawyer.qualifications,
        specialization: lawyer.specialization,
        yearsOfExperience: lawyer.yearsOfExperience,
        location: lawyer.location,
        consultationFee: lawyer.consultationFee,
        bio: lawyer.bio,
        profilePhoto: lawyer.profilePhoto,
        verificationStatus: lawyer.verificationStatus,
        isAvailable: lawyer.isAvailable,
      },
      availableSlots,
    });
  } catch (error) {
    next(error);
  }
};
