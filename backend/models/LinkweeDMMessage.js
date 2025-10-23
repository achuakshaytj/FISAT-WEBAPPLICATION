const mongoose = require('mongoose');

const LinkweeDMMessageSchema = new mongoose.Schema(
  {
    thread: { type: mongoose.Schema.Types.ObjectId, ref: 'LinkweeDMThread', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

LinkweeDMMessageSchema.index({ thread: 1, createdAt: 1 });

module.exports = mongoose.model('LinkweeDMMessage', LinkweeDMMessageSchema);
