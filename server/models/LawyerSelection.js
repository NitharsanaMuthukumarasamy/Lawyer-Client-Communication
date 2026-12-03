const mongoose = require('mongoose');

const lawyerSelectionSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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
      enum: ['active', 'rejected_by_client', 'superseded'],
      default: 'active',
      index: true,
    },
    selectedAt: {
      type: Date,
      default: Date.now,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('LawyerSelection', lawyerSelectionSchema);
