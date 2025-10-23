const mongoose = require('mongoose');

const LinkweeDMThreadSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

LinkweeDMThreadSchema.index({ participants: 1 });
LinkweeDMThreadSchema.index({ lastMessageAt: -1 });

module.exports = mongoose.model('LinkweeDMThread', LinkweeDMThreadSchema);
