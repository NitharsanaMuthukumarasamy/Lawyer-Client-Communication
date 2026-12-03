const mongoose = require('mongoose');

const chatSessionSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null,
      index: true,
    },
    title: {
      type: String,
      default: 'Legal Assistance Chat',
    },
    messages: [
      {
        sender: {
          type: String,
          enum: ['user', 'assistant', 'system'],
          required: true,
        },
        text: {
          type: String,
          required: true,
        },
        metadata: {
          type: mongoose.Schema.Types.Mixed,
          default: {},
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ChatSession', chatSessionSchema);
