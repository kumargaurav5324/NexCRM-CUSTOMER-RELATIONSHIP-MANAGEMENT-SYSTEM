const express = require('express');
const router = express.Router();
const FollowUp = require('../models/FollowUp');
const { protect } = require('../middleware/auth');

router.use(protect);

// Get all follow-ups (upcoming)
router.get('/', async (req, res) => {
  try {
    const { completed, customer } = req.query;
    const query = { createdBy: req.user._id };
    if (completed !== undefined) query.completed = completed === 'true';
    if (customer) query.customer = customer;

    const followups = await FollowUp.find(query)
      .populate('customer', 'name email company')
      .sort('dueDate');
    res.json({ success: true, data: followups });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create follow-up
router.post('/', async (req, res) => {
  try {
    const followup = await FollowUp.create({ ...req.body, createdBy: req.user._id });
    const populated = await followup.populate('customer', 'name email company');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Mark complete
router.put('/:id/complete', async (req, res) => {
  try {
    const followup = await FollowUp.findByIdAndUpdate(
      req.params.id,
      { completed: true, completedAt: new Date() },
      { new: true }
    ).populate('customer', 'name email company');
    res.json({ success: true, data: followup });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Delete follow-up
router.delete('/:id', async (req, res) => {
  try {
    await FollowUp.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Follow-up deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
