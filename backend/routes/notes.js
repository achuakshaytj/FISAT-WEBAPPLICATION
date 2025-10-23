const express = require('express');
const Note = require('../models/Note');
const { authenticateToken, requireFaculty } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/notes
// @desc    List notes (students read-only)
// @access  Private (Any authenticated user)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { q, subject, course, tags, page = 1, limit = 10, sort = '-createdAt' } = req.query;

    const filter = { isPublished: true };
    if (subject) filter.subject = subject;
    if (course) filter.course = course;
    if (tags) filter.tags = { $in: String(tags).split(',').map((t) => t.trim()).filter(Boolean) };
    if (q) filter.$text = { $search: q };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [items, total] = await Promise.all([
      Note.find(filter)
        .populate('createdBy', 'username profile.name userType')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Note.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        notes: items,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    console.error('List notes error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/notes/:id
// @desc    Get a note by id (students read-only)
// @access  Private (Any authenticated user)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate('createdBy', 'username profile.name userType');
    if (!note || !note.isPublished) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }
    res.json({ success: true, data: { note } });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/notes
// @desc    Create a note (faculty only)
// @access  Private (Faculty)
router.post('/', authenticateToken, requireFaculty, async (req, res) => {
  try {
    const { title, content, subject, course, tags = [], isPublished = true } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const note = new Note({
      title,
      content,
      subject,
      course,
      tags,
      isPublished,
      createdBy: req.user._id,
    });

    await note.save();
    res.status(201).json({ success: true, message: 'Note created', data: { note } });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/notes/:id
// @desc    Update a note (faculty only, only author)
// @access  Private (Faculty)
router.put('/:id', authenticateToken, requireFaculty, async (req, res) => {
  try {
    const { title, content, subject, course, tags, isPublished } = req.body;

    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    // Optional: restrict edit to author
    if (String(note.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not allowed to edit this note' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (subject !== undefined) note.subject = subject;
    if (course !== undefined) note.course = course;
    if (tags !== undefined) note.tags = tags;
    if (isPublished !== undefined) note.isPublished = isPublished;

    await note.save();
    res.json({ success: true, message: 'Note updated', data: { note } });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/notes/:id
// @desc    Delete a note (faculty only, only author)
// @access  Private (Faculty)
router.delete('/:id', authenticateToken, requireFaculty, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    if (String(note.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not allowed to delete this note' });
    }

    await note.deleteOne();
    res.json({ success: true, message: 'Note deleted' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
