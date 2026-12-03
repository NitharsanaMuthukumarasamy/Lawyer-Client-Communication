const AvailabilitySlot = require('../models/AvailabilitySlot');

// @desc    Add availability slots for a lawyer
// @route   POST /api/availability
// @access  Private (Verified Lawyer)
exports.createSlots = async (req, res, next) => {
  try {
    const { date, startTime, endTime } = req.body;
    const lawyer = req.lawyerProfile;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide date (YYYY-MM-DD), start time (HH:mm), and end time (HH:mm).',
      });
    }

    // Validate date is not in past
    const todayStr = new Date().toISOString().slice(0, 10);
    if (date < todayStr) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create consultation slots in the past.',
      });
    }

    // Check duplicate slot
    const existing = await AvailabilitySlot.findOne({
      lawyer: lawyer._id,
      date,
      startTime,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A consultation slot for this date and time already exists.',
      });
    }

    const slot = await AvailabilitySlot.create({
      lawyer: lawyer._id,
      date,
      startTime,
      endTime,
      isBooked: false,
    });

    res.status(201).json({
      success: true,
      message: 'Consultation slot published successfully.',
      slot,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get slots for a lawyer
// @route   GET /api/availability/lawyer/:lawyerId
// @access  Public / Private
exports.getLawyerSlots = async (req, res, next) => {
  try {
    const { lawyerId } = req.params;
    const todayStr = new Date().toISOString().slice(0, 10);

    // If logged-in lawyer requests their own slots, show all (including booked)
    const isOwner =
      req.user &&
      req.user.role === 'lawyer' &&
      req.lawyerProfile &&
      req.lawyerProfile._id.toString() === lawyerId.toString();

    const query = {
      lawyer: lawyerId,
      date: { $gte: todayStr },
    };

    if (!isOwner) {
      query.isBooked = false;
    }

    const slots = await AvailabilitySlot.find(query)
      .populate('bookedByAppointment', 'referenceId status client')
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: slots.length,
      slots,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an unbooked availability slot
// @route   DELETE /api/availability/:id
// @access  Private (Verified Lawyer)
exports.deleteSlot = async (req, res, next) => {
  try {
    const slot = await AvailabilitySlot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Availability slot not found.',
      });
    }

    if (slot.lawyer.toString() !== req.lawyerProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this slot.',
      });
    }

    if (slot.isBooked) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete an already confirmed appointment slot. Use the appointment cancellation workflow instead.',
      });
    }

    await slot.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Consultation slot removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};
