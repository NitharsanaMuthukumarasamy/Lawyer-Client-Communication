const express = require('express');
const router = express.Router();
const {
  getIncomingComplaints,
  getAcceptedCases,
  getLawyerProfile,
  updateLawyerProfile,
  getAllApprovedLawyers,
  getLawyerById,
} = require('../controllers/lawyerController');
const { protect, authorize, requireVerifiedLawyer } = require('../middleware/auth');

// Public lawyer directory
router.get('/lawyers', getAllApprovedLawyers);
router.get('/lawyers/:id', getLawyerById);

// Private lawyer routes
router.get('/lawyer/complaints', protect, requireVerifiedLawyer, getIncomingComplaints);
router.get('/lawyer/cases', protect, requireVerifiedLawyer, getAcceptedCases);
router.get('/lawyer/profile', protect, authorize('lawyer'), getLawyerProfile);
router.patch('/lawyer/profile', protect, authorize('lawyer'), updateLawyerProfile);

module.exports = router;
