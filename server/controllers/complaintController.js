const fs = require('fs');
const Complaint = require('../models/Complaint');
const UploadedFile = require('../models/UploadedFile');
const LawyerProfile = require('../models/LawyerProfile');
const CaseResponse = require('../models/CaseResponse');
const LawyerSelection = require('../models/LawyerSelection');
const Notification = require('../models/Notification');
const AvailabilitySlot = require('../models/AvailabilitySlot');
const logAudit = require('../utils/auditLogger');
const { emitNotificationToUser } = require('../services/socketService');

// Helper to generate unique complaint reference ID
const generateReferenceId = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `CMP-${dateStr}-${randomSuffix}`;
};

// @desc    Submit a new legal complaint
// @route   POST /api/complaints
// @access  Private (Client)
exports.createComplaint = async (req, res, next) => {
  try {
    const { title, legalCategory, description, city, state, urgency, incidentDate, consentGiven } = req.body;

    if (!consentGiven || consentGiven === 'false') {
      return res.status(400).json({
        success: false,
        message: 'You must provide consent to process your complaint.',
      });
    }

    // Process uploaded documents (also persist binary to MongoDB for ephemeral cloud hosts)
    const supportingDocuments = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        supportingDocuments.push({
          filename: file.filename,
          originalName: file.originalname,
          path: `/uploads/${file.filename}`,
          mimeType: file.mimetype,
          size: file.size,
        });

        try {
          const buffer = fs.readFileSync(file.path);
          await UploadedFile.create({
            filename: file.filename,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            data: buffer,
          });
        } catch (fileErr) {
          console.warn('Cloud file persistence fallback warning:', fileErr.message);
        }
      }
    }

    const referenceId = generateReferenceId();

    const complaint = await Complaint.create({
      referenceId,
      client: req.user._id,
      title,
      legalCategory,
      description,
      city,
      state,
      urgency: urgency || 'medium',
      incidentDate: incidentDate ? new Date(incidentDate) : undefined,
      supportingDocuments,
      consentGiven: true,
      status: 'submitted',
    });

    // Find verified, active lawyers matching this legalCategory or state/city
    const matchingLawyers = await LawyerProfile.find({
      verificationStatus: 'approved',
      isAvailable: true,
      $or: [
        { specialization: legalCategory },
        { specialization: 'Other' },
      ],
    }).populate('user', '_id email name');

    // Notify matching lawyers
    for (const lawyer of matchingLawyers) {
      if (lawyer.user) {
        const notif = await Notification.create({
          user: lawyer.user._id,
          title: `New Case Request: ${legalCategory}`,
          message: `A new client complaint "${title}" (${city}, ${state}) matches your specialization. Review and respond to accept the case.`,
          type: 'complaint_new',
          data: { complaintId: complaint._id, referenceId },
        });
        emitNotificationToUser(lawyer.user._id, notif);
      }
    }

    await logAudit({
      performedBy: req.user._id,
      action: 'COMPLAINT_SUBMITTED',
      targetType: 'Complaint',
      targetId: complaint._id,
      details: { referenceId, legalCategory, urgency },
      req,
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully and forwarded to eligible legal specialists.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints submitted by logged-in client
// @route   GET /api/complaints/my
// @access  Private (Client)
exports.getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ client: req.user._id })
      .populate('selectedLawyer')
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

// @desc    Get single complaint details
// @route   GET /api/complaints/:id
// @access  Private (Owner Client, Responding Lawyer, or Admin)
exports.getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('client', 'name email phone')
      .populate({
        path: 'selectedLawyer',
        populate: { path: 'user', select: 'name email phone' },
      });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    // Access authorization:
    // Client can view their own;
    // Admin can view all;
    // Lawyer can view if verified and case is submitted/open or they responded
    if (req.user.role === 'client' && complaint.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this complaint.',
      });
    }

    // Fetch responses for this complaint
    let responses = [];
    if (req.user.role === 'client' || req.user.role === 'admin') {
      responses = await CaseResponse.find({ complaint: complaint._id })
        .populate({
          path: 'lawyer',
          populate: { path: 'user', select: 'name email phone' },
        })
        .sort({ respondedAt: -1 });
    } else if (req.user.role === 'lawyer' && req.lawyerProfile) {
      responses = await CaseResponse.find({
        complaint: complaint._id,
        lawyer: req.lawyerProfile._id,
      });
    }

    res.status(200).json({
      success: true,
      complaint,
      responses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint details
// @route   PATCH /api/complaints/:id
// @access  Private (Client)
exports.updateComplaint = async (req, res, next) => {
  try {
    let complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (complaint.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this complaint.',
      });
    }

    if (complaint.status === 'in_consultation' || complaint.status === 'closed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit a complaint that is already in consultation or closed.',
      });
    }

    const { title, description, urgency, city, state } = req.body;
    if (title) complaint.title = title;
    if (description) complaint.description = description;
    if (urgency) complaint.urgency = urgency;
    if (city) complaint.city = city;
    if (state) complaint.state = state;

    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Close complaint explicitly
// @route   PATCH /api/complaints/:id/close
// @access  Private (Client)
exports.closeComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (complaint.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to close this complaint.',
      });
    }

    complaint.status = 'closed';
    complaint.closedAt = new Date();
    await complaint.save();

    await logAudit({
      performedBy: req.user._id,
      action: 'COMPLAINT_CLOSED',
      targetType: 'Complaint',
      targetId: complaint._id,
      details: { referenceId: complaint.referenceId },
      req,
    });

    res.status(200).json({
      success: true,
      message: 'Complaint closed successfully.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all lawyers who accepted the complaint
// @route   GET /api/complaints/:id/lawyers
// @access  Private (Client, Admin)
exports.getComplaintLawyers = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (req.user.role === 'client' && complaint.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view lawyers for this complaint.',
      });
    }

    const acceptedResponses = await CaseResponse.find({
      complaint: complaint._id,
      status: 'accepted',
    }).populate({
      path: 'lawyer',
      populate: { path: 'user', select: 'name email phone' },
    });

    // For each lawyer, count available unbooked slots
    const lawyersList = [];
    for (const resp of acceptedResponses) {
      if (resp.lawyer) {
        const availableSlotsCount = await AvailabilitySlot.countDocuments({
          lawyer: resp.lawyer._id,
          isBooked: false,
          date: { $gte: new Date().toISOString().slice(0, 10) },
        });

        lawyersList.push({
          ...resp.lawyer.toObject(),
          responseNote: resp.note,
          respondedAt: resp.respondedAt,
          availableSlotsCount,
        });
      }
    }

    res.status(200).json({
      success: true,
      count: lawyersList.length,
      lawyers: lawyersList,
      selectedLawyerId: complaint.selectedLawyer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Client selects one accepted lawyer
// @route   POST /api/complaints/:id/select-lawyer
// @access  Private (Client)
exports.selectLawyer = async (req, res, next) => {
  try {
    const { lawyerId } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (complaint.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to select a lawyer for this complaint.',
      });
    }

    // Verify lawyer exists and accepted this complaint
    const acceptance = await CaseResponse.findOne({
      complaint: complaint._id,
      lawyer: lawyerId,
      status: 'accepted',
    }).populate({
      path: 'lawyer',
      populate: { path: 'user', select: 'name email phone' },
    });

    if (!acceptance) {
      return res.status(400).json({
        success: false,
        message: 'This lawyer has not accepted your complaint or is not eligible for selection.',
      });
    }

    // Mark previous active selection as superseded
    await LawyerSelection.updateMany(
      { complaint: complaint._id, status: 'active' },
      { status: 'superseded' }
    );

    // Create new active selection
    const selection = await LawyerSelection.create({
      complaint: complaint._id,
      client: req.user._id,
      lawyer: lawyerId,
      status: 'active',
      selectedAt: new Date(),
    });

    // Update complaint
    complaint.selectedLawyer = lawyerId;
    complaint.selectedAt = new Date();
    complaint.status = 'lawyer_selected';
    await complaint.save();

    // Notify the selected lawyer
    if (acceptance.lawyer && acceptance.lawyer.user) {
      const notif = await Notification.create({
        user: acceptance.lawyer.user._id,
        title: 'You Have Been Selected by Client!',
        message: `Client ${req.user.name} selected you for Case "${complaint.title}" (${complaint.referenceId}). Ensure your consultation availability slots are up-to-date for booking.`,
        type: 'lawyer_selected',
        data: { complaintId: complaint._id, referenceId: complaint.referenceId },
      });
      emitNotificationToUser(acceptance.lawyer.user._id, notif);
    }

    await logAudit({
      performedBy: req.user._id,
      action: 'LAWYER_SELECTED',
      targetType: 'Complaint',
      targetId: complaint._id,
      details: { lawyerId, referenceId: complaint.referenceId },
      req,
    });

    res.status(200).json({
      success: true,
      message: 'Lawyer selected successfully. You can now book an appointment from their available slots.',
      complaint,
      selection,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Client rejects a proposed lawyer
// @route   POST /api/complaints/:id/reject-lawyer
// @access  Private (Client)
exports.rejectLawyer = async (req, res, next) => {
  try {
    const { lawyerId, rejectionReason } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (complaint.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject lawyers for this complaint.',
      });
    }

    // Record rejection
    await LawyerSelection.create({
      complaint: complaint._id,
      client: req.user._id,
      lawyer: lawyerId,
      status: 'rejected_by_client',
      rejectionReason: rejectionReason || 'Client opted for an alternate practitioner.',
    });

    // If this was the currently selected lawyer, reset selection and keep complaint open
    if (complaint.selectedLawyer && complaint.selectedLawyer.toString() === lawyerId.toString()) {
      complaint.selectedLawyer = null;
      complaint.selectedAt = null;
      complaint.status = 'responses_pending';
      await complaint.save();
    }

    await logAudit({
      performedBy: req.user._id,
      action: 'LAWYER_REJECTED_BY_CLIENT',
      targetType: 'Complaint',
      targetId: complaint._id,
      details: { lawyerId, referenceId: complaint.referenceId },
      req,
    });

    res.status(200).json({
      success: true,
      message: 'Lawyer rejected. Your complaint remains active and available for other eligible lawyers.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};
