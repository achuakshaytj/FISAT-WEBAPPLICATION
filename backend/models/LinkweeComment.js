const mongoose = require('mongoose');

const linkweeCommentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'LinkweePost', required: true },
    parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'LinkweeComment', default: null },
    text: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LinkweeComment', linkweeCommentSchema);
