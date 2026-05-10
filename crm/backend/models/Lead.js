const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Lead title is required'] },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Interested', 'Proposal', 'Closed Won', 'Closed Lost'],
    default: 'New'
  },
  value: { type: Number, default: 0 },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  source: { type: String, enum: ['Website', 'Referral', 'Social Media', 'Email', 'Cold Call', 'Other'], default: 'Other' },
  description: { type: String, default: '' },
  followUpDate: { type: Date },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  closedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

leadSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  if (this.status === 'Closed Won' || this.status === 'Closed Lost') {
    if (!this.closedAt) this.closedAt = Date.now();
  }
  next();
});

module.exports = mongoose.model('Lead', leadSchema);
