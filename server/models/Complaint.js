const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    legalCategory: {
      type: String,
      required: [true, 'Legal category is required'],
      enum: [
        'Family Law',
        'Property Disputes',
        'Criminal Law',
        'Civil Disputes',
        'Consumer Complaints',
        'Employment Law',
        'Business and Contract Law',
        'Cybercrime',
        'Other',
      ],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    incidentDate: {
      type: Date,
    },
    supportingDocuments: [
      {
        filename: String,
        originalName: String,
        path: String,
        mimeType: String,
        size: Number,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    consentGiven: {
      type: Boolean,
      required: [true, 'Consent is required to submit a complaint'],
      default: true,
    },
    status: {
      type: String,
      enum: ['submitted', 'responses_pending', 'lawyer_selected', 'in_consultation', 'closed'],
      default: 'submitted',
      index: true,
    },
    selectedLawyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LawyerProfile',
      default: null,
    },
    selectedAt: {
      type: Date,
      default: null,
    },
    responseCount: {
      type: Number,
      default: 0,
    },
    closedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ legalCategory: 1, state: 1, city: 1, status: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
