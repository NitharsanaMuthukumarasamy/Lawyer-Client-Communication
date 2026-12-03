const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getPendingLawyers,
  verifyLawyer,
  getAllComplaints,
  getAllAppointments,
  getAllUsers,
  updateUserStatus,
  getAuditLogs,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/lawyers/pending', getPendingLawyers);
router.patch('/lawyers/:id/verification', verifyLawyer);
router.get('/complaints', getAllComplaints);
router.get('/appointments', getAllAppointments);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
