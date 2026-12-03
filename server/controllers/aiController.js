const Complaint = require('../models/Complaint');
const CaseResponse = require('../models/CaseResponse');
const ChatSession = require('../models/ChatSession');
const AvailabilitySlot = require('../models/AvailabilitySlot');
const aiService = require('../services/aiService');

// @desc    Legal assistant chat
// @route   POST /api/ai/chat
// @access  Private (Client)
exports.chat = async (req, res, next) => {
  try {
    const { message, complaintId } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message for the legal assistant.',
      });
    }

    let complaintContext = null;
    if (complaintId) {
      complaintContext = await Complaint.findById(complaintId);
      if (complaintContext && req.user.role === 'client' && complaintContext.client.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to reference this complaint.',
        });
      }
    }

    // Retrieve or create chat session for this user
    let session = await ChatSession.findOne({
      client: req.user._id,
      ...(complaintId ? { complaint: complaintId } : { complaint: null }),
    });

    if (!session) {
      session = new ChatSession({
        client: req.user._id,
        complaint: complaintId || null,
        messages: [],
      });
    }

    // Call AI service
    const response = await aiService.generateChatResponse({
      message,
      history: session.messages,
      complaintContext,
    });

    // Save history
    session.messages.push({
      sender: 'user',
      text: message,
    });
    session.messages.push({
      sender: 'assistant',
      text: response.reply,
      metadata: {
        isDemoMode: response.isDemoMode,
        suggestedCategory: response.suggestedCategory,
        source: response.source,
      },
    });

    await session.save();

    res.status(200).json({
      success: true,
      reply: response.reply,
      isDemoMode: response.isDemoMode,
      suggestedCategory: response.suggestedCategory,
      source: response.source,
      sessionId: session._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Compare lawyers who accepted a specific complaint
// @route   POST /api/ai/compare-lawyers
// @access  Private (Client, Admin)
exports.compareLawyers = async (req, res, next) => {
  try {
    const { complaintId } = req.body;

    if (!complaintId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a complaintId to compare lawyers.',
      });
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (req.user.role === 'client' && complaint.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to compare lawyers for this complaint.',
      });
    }

    // Fetch accepted responses
    const acceptedResponses = await CaseResponse.find({
      complaint: complaint._id,
      status: 'accepted',
    }).populate({
      path: 'lawyer',
      populate: { path: 'user', select: 'name email phone' },
    });

    if (acceptedResponses.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No lawyers have accepted this complaint yet. Comparison will become available once lawyers review and accept your complaint.',
        comparison: null,
        acceptedCount: 0,
      });
    }

    // Attach available slot counts
    const acceptedLawyers = [];
    for (const r of acceptedResponses) {
      if (r.lawyer) {
        const slotsCount = await AvailabilitySlot.countDocuments({
          lawyer: r.lawyer._id,
          isBooked: false,
          date: { $gte: new Date().toISOString().slice(0, 10) },
        });

        acceptedLawyers.push({
          ...r.lawyer.toObject(),
          availableSlotsCount: slotsCount,
        });
      }
    }

    const comparisonResult = await aiService.compareAcceptedLawyers({
      complaint,
      acceptedLawyers,
    });

    res.status(200).json({
      success: true,
      complaintTitle: complaint.title,
      complaintCategory: complaint.legalCategory,
      acceptedCount: acceptedLawyers.length,
      ...comparisonResult,
    });
  } catch (error) {
    next(error);
  }
};
