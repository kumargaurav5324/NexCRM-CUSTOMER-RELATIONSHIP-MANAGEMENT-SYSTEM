const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Lead = require('../models/Lead');
const Note = require('../models/Note');
const FollowUp = require('../models/FollowUp');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [
      totalCustomers,
      newCustomersThisMonth,
      totalLeads,
      leadsByStatus,
      totalLeadValue,
      wonLeadValue,
      recentNotes,
      upcomingFollowUps,
      overdueFollowUps,
      monthlyLeads
    ] = await Promise.all([
      Customer.countDocuments(),
      Customer.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Lead.countDocuments(),
      Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, value: { $sum: '$value' } } }]),
      Lead.aggregate([{ $group: { _id: null, total: { $sum: '$value' } } }]),
      Lead.aggregate([{ $match: { status: 'Closed Won' } }, { $group: { _id: null, total: { $sum: '$value' } } }]),
      Note.find().populate('customer', 'name').populate('createdBy', 'name').sort('-createdAt').limit(5),
      FollowUp.find({ completed: false, dueDate: { $gte: now, $lte: sevenDaysLater } })
        .populate('customer', 'name email')
        .sort('dueDate')
        .limit(5),
      FollowUp.countDocuments({ completed: false, dueDate: { $lt: now } }),
      Lead.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalCustomers,
        newCustomersThisMonth,
        totalLeads,
        leadsByStatus,
        totalLeadValue: totalLeadValue[0]?.total || 0,
        wonLeadValue: wonLeadValue[0]?.total || 0,
        recentNotes,
        upcomingFollowUps,
        overdueFollowUps,
        monthlyLeads
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
