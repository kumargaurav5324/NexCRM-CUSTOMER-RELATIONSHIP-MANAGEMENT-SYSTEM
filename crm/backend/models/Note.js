const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
  text: { type: String, required: [true, 'Note text is required'] },
  type: {
    type: String,
    enum: ['call', 'email', 'meeting', 'note', 'task'],
    default: 'note'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Note', noteSchema);
