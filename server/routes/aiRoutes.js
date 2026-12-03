const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { chat, compareLawyers } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

// Rate limiting for AI endpoints
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 AI queries per 15 min
  message: {
    success: false,
    message: 'Too many requests to the AI service from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/chat', protect, authorize('client'), aiLimiter, chat);
router.post('/compare-lawyers', protect, authorize('client', 'admin'), aiLimiter, compareLawyers);

module.exports = router;
