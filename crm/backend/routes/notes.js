const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const { protect } = require('../middleware/auth');

router.use(protect);

// Get notes for a customer
router.get('/customer/:customerId', async (req, res) => {
  try {
    const notes = await Note.find({ customer: req.params.customerId })
      .populate('createdBy', 'name')
      .sort('-createdAt');
    res.json({ success: true, data: notes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create note
router.post('/', async (req, res) => {
  try {
    const note = await Note.create({ ...req.body, createdBy: req.user._id });
    const populated = await note.populate('createdBy', 'name');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Delete note
router.delete('/:id', async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
