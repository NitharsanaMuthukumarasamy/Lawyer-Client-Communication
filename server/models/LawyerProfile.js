const mongoose = require('mongoose');

const lawyerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    barRegistrationNumber: {
      type: String,
      required: [true, 'Bar registration number is required'],
      unique: true,
      trim: true,
    },
    qualifications: {
      type: String,
      required: [true, 'Qualifications are required'],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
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
    },
    yearsOfExperience: {
      type: Number,
      required: [true, 'Years of experience is required'],
      min: [0, 'Experience cannot be negative'],
    },
    location: {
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
    },
    consultationFee: {
      type: Number,
      required: [true, 'Consultation fee is required'],
      min: [0, 'Fee cannot be negative'],
    },
    bio: {
      type: String,
      required: [true, 'Professional biography is required'],
      trim: true,
      maxlength: [2000, 'Biography cannot exceed 2000 characters'],
    },
    profilePhoto: {
      type: String,
      default: '',
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    verifiedAt: {
      type: Date,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

lawyerProfileSchema.index({ specialization: 1, 'location.state': 1, 'location.city': 1 });
lawyerProfileSchema.index({ verificationStatus: 1 });

module.exports = mongoose.model('LawyerProfile', lawyerProfileSchema);
