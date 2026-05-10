const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const { protect } = require('../middleware/auth');

router.use(protect);

// Get all leads with filter
router.get('/', async (req, res) => {
  try {
    const { status, priority, customer, search, page = 1, limit = 20, sort = '-createdAt' } = req.query;
    const query = {};

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (customer) query.customer = customer;
    if (search) query.title = { $regex: search, $options: 'i' };

    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .populate('customer', 'name email company')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, data: leads, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get kanban grouped leads
router.get('/kanban', async (req, res) => {
  try {
    const statuses = ['New', 'Contacted', 'Interested', 'Proposal', 'Closed Won', 'Closed Lost'];
    const result = {};

    for (const status of statuses) {
      result[status] = await Lead.find({ status })
        .populate('customer', 'name email company')
        .sort('-updatedAt')
        .limit(50);
    }

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get single lead
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('customer', 'name email company phone')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create lead
router.post('/', async (req, res) => {
  try {
    const lead = await Lead.create({ ...req.body, createdBy: req.user._id });
    const populated = await lead.populate('customer', 'name email company');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Update lead (including status drag-and-drop)
router.put('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: new Date() }, { new: true, runValidators: true })
      .populate('customer', 'name email company');
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Delete lead
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, message: 'Lead deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
