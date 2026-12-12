const Appointment = require('../models/Appointment');
const AvailabilitySlot = require('../models/AvailabilitySlot');
const Complaint = require('../models/Complaint');
const LawyerProfile = require('../models/LawyerProfile');
const CaseResponse = require('../models/CaseResponse');
const Notification = require('../models/Notification');
const logAudit = require('../utils/auditLogger');
const { emitNotificationToUser } = require('../services/socketService');

// Helper to generate unique appointment reference ID
const generateAppointmentRefId = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `APT-${dateStr}-${randomSuffix}`;
};

// @desc    Book a consultation appointment (Atomic slot reservation)
// @route   POST /api/appointments
// @access  Private (Client)
exports.bookAppointment = async (req, res, next) => {
  try {
    const { complaintId, lawyerId, slotId, meetingType, notes } = req.body;

    if (!complaintId || !lawyerId || !slotId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide complaintId, lawyerId, and slotId.',
      });
    }

    // 1. Verify complaint ownership
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    if (complaint.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to book an appointment for this complaint.' });
    }

    // 2. Verify lawyer accepted this complaint
    const acceptance = await CaseResponse.findOne({
      complaint: complaintId,
      lawyer: lawyerId,
      status: 'accepted',
    });
    if (!acceptance) {
      return res.status(400).json({
        success: false,
        message: 'You can only book an appointment with a lawyer who has accepted your complaint.',
      });
    }

    const lawyer = await LawyerProfile.findById(lawyerId).populate('user', 'name email phone');
    if (!lawyer) {
      return res.status(404).json({ success: false, message: 'Lawyer profile not found.' });
    }

    // 3. Atomically claim slot (Conditional update to prevent race conditions / double-booking)
    const claimedSlot = await AvailabilitySlot.findOneAndUpdate(
      { _id: slotId, lawyer: lawyerId, isBooked: false },
      { isBooked: true },
      { new: true }
    );

    if (!claimedSlot) {
      return res.status(409).json({
        success: false,
        message: 'This consultation slot has just been reserved by another client or is no longer available. Please select another slot.',
      });
    }

    const referenceId = generateAppointmentRefId();

    const resolvedMeetingType = meetingType || 'video';
    let generatedMeetingLink = '';
    if (resolvedMeetingType === 'in_person') {
      generatedMeetingLink = `Chambers of Adv. ${lawyer.user?.name}, ${lawyer.location.city}`;
    } else if (resolvedMeetingType === 'video') {
      const whatsappMsg = encodeURIComponent(
        `Hello, joining JurisLink Video Consultation (${referenceId}) for Case ${complaint.referenceId}.`
      );
      generatedMeetingLink = `https://wa.me/919361115086?text=${whatsappMsg}`;
    } else {
      generatedMeetingLink = `tel:+919361115086`;
    }

    // 4. Create appointment
    const appointment = await Appointment.create({
      referenceId,
      client: req.user._id,
      lawyer: lawyer._id,
      complaint: complaint._id,
      slot: claimedSlot._id,
      appointmentDate: claimedSlot.date,
      startTime: claimedSlot.startTime,
      endTime: claimedSlot.endTime,
      consultationFee: lawyer.consultationFee,
      status: 'confirmed',
      meetingType: resolvedMeetingType,
      meetingLink: generatedMeetingLink,
      notes: notes || '',
    });

    // 5. Update slot with appointment link
    claimedSlot.bookedByAppointment = appointment._id;
    await claimedSlot.save();

    // 6. Update complaint status
    complaint.selectedLawyer = lawyer._id;
    complaint.status = 'in_consultation';
    await complaint.save();

    // 7. Send notifications to Client and Lawyer
    const clientNotif = await Notification.create({
      user: req.user._id,
      title: 'Consultation Appointment Confirmed!',
      message: `Your consultation with Adv. ${lawyer.user?.name} is confirmed for ${claimedSlot.date} from ${claimedSlot.startTime} to ${claimedSlot.endTime}. Ref: ${referenceId}`,
      type: 'appointment_booked',
      data: { appointmentId: appointment._id, referenceId },
    });
    emitNotificationToUser(req.user._id, clientNotif);

    if (lawyer.user) {
      const lawyerNotif = await Notification.create({
        user: lawyer.user._id,
        title: 'New Consultation Booked!',
        message: `Client ${req.user.name} booked a consultation for Case "${complaint.title}" on ${claimedSlot.date} at ${claimedSlot.startTime}. Ref: ${referenceId}`,
        type: 'appointment_booked',
        data: { appointmentId: appointment._id, referenceId },
      });
      emitNotificationToUser(lawyer.user._id, lawyerNotif);
    }

    await logAudit({
      performedBy: req.user._id,
      action: 'APPOINTMENT_BOOKED',
      targetType: 'Appointment',
      targetId: appointment._id,
      details: { referenceId, lawyerId, slotId, date: claimedSlot.date },
      req,
    });

    res.status(201).json({
      success: true,
      message: 'Consultation appointment confirmed successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointments for logged-in user (Client or Lawyer)
// @route   GET /api/appointments/my
// @access  Private
exports.getMyAppointments = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'client') {
      query.client = req.user._id;
    } else if (req.user.role === 'lawyer' && req.lawyerProfile) {
      query.lawyer = req.lawyerProfile._id;
    } else if (req.user.role === 'admin') {
      // Admin sees all
    }

    const appointments = await Appointment.find(query)
      .populate('client', 'name email phone')
      .populate({
        path: 'lawyer',
        populate: { path: 'user', select: 'name email phone' },
      })
      .populate('complaint', 'referenceId title legalCategory city state')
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

// @desc    Get single appointment details
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('client', 'name email phone')
      .populate({
        path: 'lawyer',
        populate: { path: 'user', select: 'name email phone' },
      })
      .populate('complaint');

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // Verify authorization
    const isClient = req.user.role === 'client' && appointment.client._id.toString() === req.user._id.toString();
    const isLawyer = req.user.role === 'lawyer' && req.lawyerProfile && appointment.lawyer._id.toString() === req.lawyerProfile._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isClient && !isLawyer && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this appointment.' });
    }

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an appointment
// @route   PATCH /api/appointments/:id/cancel
// @access  Private (Client, Lawyer, Admin)
exports.cancelAppointment = async (req, res, next) => {
  try {
    const { cancellationReason } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('client', 'name email')
      .populate({ path: 'lawyer', populate: { path: 'user', select: 'name email' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment that is already ${appointment.status}.`,
      });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = cancellationReason || 'Cancelled by participant';
    appointment.cancelledBy = req.user._id;
    appointment.cancelledAt = new Date();
    await appointment.save();

    // Release slot back to unbooked
    if (appointment.slot) {
      await AvailabilitySlot.findByIdAndUpdate(appointment.slot, {
        isBooked: false,
        bookedByAppointment: null,
      });
    }

    // Notify the other participant
    const notifyTarget =
      req.user.role === 'client'
        ? appointment.lawyer?.user?._id
        : appointment.client?._id;

    if (notifyTarget) {
      const notif = await Notification.create({
        user: notifyTarget,
        title: 'Consultation Appointment Cancelled',
        message: `The consultation on ${appointment.appointmentDate} at ${appointment.startTime} (${appointment.referenceId}) was cancelled. Reason: ${appointment.cancellationReason}`,
        type: 'appointment_cancelled',
        data: { appointmentId: appointment._id, referenceId: appointment.referenceId },
      });
      emitNotificationToUser(notifyTarget, notif);
    }

    await logAudit({
      performedBy: req.user._id,
      action: 'APPOINTMENT_CANCELLED',
      targetType: 'Appointment',
      targetId: appointment._id,
      details: { referenceId: appointment.referenceId, reason: cancellationReason },
      req,
    });

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully and slot released.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reschedule appointment to a new slot
// @route   PATCH /api/appointments/:id/reschedule
// @access  Private (Client)
exports.rescheduleAppointment = async (req, res, next) => {
  try {
    const { newSlotId } = req.body;
    const oldAppointment = await Appointment.findById(req.params.id)
      .populate({ path: 'lawyer', populate: { path: 'user', select: 'name email' } });

    if (!oldAppointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (oldAppointment.status === 'completed' || oldAppointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule an appointment that is already ${oldAppointment.status}.`,
      });
    }

    // Atomically claim new slot
    const newSlot = await AvailabilitySlot.findOneAndUpdate(
      { _id: newSlotId, lawyer: oldAppointment.lawyer._id, isBooked: false },
      { isBooked: true },
      { new: true }
    );

    if (!newSlot) {
      return res.status(409).json({
        success: false,
        message: 'The new consultation slot selected is no longer available.',
      });
    }

    // Release old slot
    if (oldAppointment.slot) {
      await AvailabilitySlot.findByIdAndUpdate(oldAppointment.slot, {
        isBooked: false,
        bookedByAppointment: null,
      });
    }

    // Update appointment details
    oldAppointment.slot = newSlot._id;
    oldAppointment.appointmentDate = newSlot.date;
    oldAppointment.startTime = newSlot.startTime;
    oldAppointment.endTime = newSlot.endTime;
    oldAppointment.status = 'confirmed';
    await oldAppointment.save();

    newSlot.bookedByAppointment = oldAppointment._id;
    await newSlot.save();

    // Notify lawyer
    if (oldAppointment.lawyer?.user?._id) {
      const notif = await Notification.create({
        user: oldAppointment.lawyer.user._id,
        title: 'Consultation Rescheduled',
        message: `Client ${req.user.name} rescheduled consultation (${oldAppointment.referenceId}) to ${newSlot.date} at ${newSlot.startTime}.`,
        type: 'appointment_rescheduled',
        data: { appointmentId: oldAppointment._id, referenceId: oldAppointment.referenceId },
      });
      emitNotificationToUser(oldAppointment.lawyer.user._id, notif);
    }

    await logAudit({
      performedBy: req.user._id,
      action: 'APPOINTMENT_RESCHEDULED',
      targetType: 'Appointment',
      targetId: oldAppointment._id,
      details: { referenceId: oldAppointment.referenceId, newDate: newSlot.date },
      req,
    });

    res.status(200).json({
      success: true,
      message: 'Appointment rescheduled successfully.',
      appointment: oldAppointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark appointment completed
// @route   PATCH /api/appointments/:id/complete
// @access  Private (Lawyer or Client)
exports.completeAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('client', 'name email')
      .populate({ path: 'lawyer', populate: { path: 'user', select: 'name email' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: `Only confirmed appointments can be marked as completed. Current status: ${appointment.status}.`,
      });
    }

    appointment.status = 'completed';
    appointment.completedAt = new Date();
    await appointment.save();

    // Notify both parties
    const participants = [appointment.client?._id, appointment.lawyer?.user?._id].filter(Boolean);
    for (const userId of participants) {
      const notif = await Notification.create({
        user: userId,
        title: 'Consultation Marked Completed',
        message: `Consultation (${appointment.referenceId}) on ${appointment.appointmentDate} was marked as completed.`,
        type: 'appointment_completed',
        data: { appointmentId: appointment._id, referenceId: appointment.referenceId },
      });
      emitNotificationToUser(userId, notif);
    }

    await logAudit({
      performedBy: req.user._id,
      action: 'APPOINTMENT_COMPLETED',
      targetType: 'Appointment',
      targetId: appointment._id,
      details: { referenceId: appointment.referenceId },
      req,
    });

    res.status(200).json({
      success: true,
      message: 'Consultation marked as completed successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};
