const mongoose = require('mongoose');

const linkweeMessageSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parentMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'LinkweeMessage', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LinkweeMessage', linkweeMessageSchema);
