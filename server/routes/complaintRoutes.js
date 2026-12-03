const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateComplaint,
  closeComplaint,
  getComplaintLawyers,
  selectLawyer,
  rejectLawyer,
} = require('../controllers/complaintController');
const { respondToComplaint } = require('../controllers/lawyerController');
const { protect, authorize, requireVerifiedLawyer } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', protect, authorize('client'), upload.array('documents', 5), createComplaint);
router.get('/my', protect, authorize('client'), getMyComplaints);
router.get('/:id', protect, getComplaintById);
router.patch('/:id', protect, authorize('client'), updateComplaint);
router.patch('/:id/close', protect, authorize('client'), closeComplaint);

// Lawyer selection workflow
router.get('/:id/lawyers', protect, getComplaintLawyers);
router.post('/:id/select-lawyer', protect, authorize('client'), selectLawyer);
router.post('/:id/reject-lawyer', protect, authorize('client'), rejectLawyer);

// Lawyer response submission
router.post('/:id/responses', protect, requireVerifiedLawyer, respondToComplaint);

module.exports = router;
