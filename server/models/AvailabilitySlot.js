const mongoose = require('mongoose');

const availabilitySlotSchema = new mongoose.Schema(
  {
    lawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LawyerProfile',
      required: true,
      index: true,
    },
    date: {
      type: String, // Format: YYYY-MM-DD
      required: [true, 'Date is required (YYYY-MM-DD)'],
      index: true,
    },
    startTime: {
      type: String, // Format: HH:mm (24-hour)
      required: [true, 'Start time is required (HH:mm)'],
    },
    endTime: {
      type: String, // Format: HH:mm (24-hour)
      required: [true, 'End time is required (HH:mm)'],
    },
    isBooked: {
      type: Boolean,
      default: false,
      index: true,
    },
    bookedByAppointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to quickly find unbooked slots for a lawyer
availabilitySlotSchema.index({ lawyer: 1, date: 1, isBooked: 1 });

module.exports = mongoose.model('AvailabilitySlot', availabilitySlotSchema);
