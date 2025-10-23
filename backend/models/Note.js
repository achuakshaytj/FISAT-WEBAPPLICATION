const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true }, // could be rich text/HTML/markdown
    subject: { type: String, trim: true },
    course: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
    isPublished: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

noteSchema.index({ title: 'text', content: 'text', tags: 1 });

module.exports = mongoose.model('Note', noteSchema);
