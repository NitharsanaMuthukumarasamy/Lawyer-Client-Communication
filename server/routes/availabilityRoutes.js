const express = require('express');
const router = express.Router();
const {
  createSlots,
  getLawyerSlots,
  deleteSlot,
} = require('../controllers/availabilityController');
const { protect, requireVerifiedLawyer } = require('../middleware/auth');

router.post('/', protect, requireVerifiedLawyer, createSlots);
router.get('/lawyer/:lawyerId', getLawyerSlots);
router.delete('/:id', protect, requireVerifiedLawyer, deleteSlot);

module.exports = router;
