const mongoose = require('mongoose');

const caseResponseSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    lawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LawyerProfile',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['accepted', 'rejected'],
      required: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Note cannot exceed 1000 characters'],
    },
    respondedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate responses from the same lawyer to the same complaint
caseResponseSchema.index({ complaint: 1, lawyer: 1 }, { unique: true });

module.exports = mongoose.model('CaseResponse', caseResponseSchema);
