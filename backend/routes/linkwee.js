const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const LinkweePost = require('../models/LinkweePost');
const LinkweeComment = require('../models/LinkweeComment');
const LinkweeMessage = require('../models/LinkweeMessage');
const multer = require('multer');
const path = require('path');
const mongoose = require('mongoose');
const LinkweeDMThread = require('../models/LinkweeDMThread');
const LinkweeDMMessage = require('../models/LinkweeDMMessage');

const router = express.Router();

// Helper: ensure student or faculty for content creation
const canCreateContent = (user) => ['student', 'faculty'].includes(user.userType);

// POSTS
// List posts (all users see all) with pagination and counts
router.get('/posts', authenticateToken, async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      LinkweePost.find()
        .populate('createdBy', 'username userType profile.name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      LinkweePost.countDocuments(),
    ]);

    // compute counts
    const postIds = items.map((p) => p._id);
    const commentsCounts = await LinkweeComment.aggregate([
      { $match: { post: { $in: postIds } } },
      { $group: { _id: '$post', count: { $sum: 1 } } },
    ]);
    const commentsCountMap = Object.fromEntries(commentsCounts.map((c) => [String(c._id), c.count]));

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const result = await Promise.all(items.map(async (p) => {
      const commentsCount = commentsCountMap[String(p._id)] || 0;
      const likesCount = Array.isArray(p.likes) ? p.likes.length : 0;
      const likedByMe = Array.isArray(p.likes) ? p.likes.some((u) => String(u) === String(req.user._id)) : false;
      // Handle both old GridFS URLs and new file system URLs
      let img = p.imageUrl || '';
      if (img && !img.startsWith('http')) {
        img = `${baseUrl}${img}`;
      }
      return {
        ...p,
        imageUrl: img,
        commentsCount,
        likesCount,
        likedByMe,
      };
    }));

    res.json({
      success: true,
      data: {
        posts: result,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (e) {
    console.error('List posts error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// =====================
// Direct Messages (DMs)
// =====================

// Get or create 1:1 thread with target user
router.post('/dm/thread/:userId', authenticateToken, async (req, res) => {
  try {
    const me = req.user._id;
    const other = req.params.userId;
    if (!other || String(other) === String(me)) return res.status(400).json({ success: false, message: 'Invalid target' });

    // Find existing thread regardless of order
    let thread = await LinkweeDMThread.findOne({ participants: { $all: [me, other], $size: 2 } });
    if (!thread) {
      thread = await LinkweeDMThread.create({ participants: [me, other], lastMessageAt: new Date() });
    }
    res.json({ success: true, data: { thread } });
  } catch (e) {
    console.error('DM get/create thread error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// List my DM threads
router.get('/dm/threads', authenticateToken, async (req, res) => {
  try {
    const me = req.user._id;
    const threads = await LinkweeDMThread.find({ participants: me })
      .sort({ lastMessageAt: -1 })
      .populate('participants', 'username profile.name userType');
    res.json({ success: true, data: { threads } });
  } catch (e) {
    console.error('DM list threads error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// List messages in a thread (must be participant)
router.get('/dm/:threadId/messages', authenticateToken, async (req, res) => {
  try {
    const me = req.user._id;
    const thread = await LinkweeDMThread.findById(req.params.threadId);
    if (!thread) return res.status(404).json({ success: false, message: 'Thread not found' });
    if (!thread.participants.some((p) => String(p) === String(me))) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const messages = await LinkweeDMMessage.find({ thread: thread._id }).sort({ createdAt: 1 }).populate('sender', 'username profile.name');
    res.json({ success: true, data: { messages } });
  } catch (e) {
    console.error('DM list messages error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Send message to a thread (must be participant)
router.post('/dm/:threadId/messages', authenticateToken, async (req, res) => {
  try {
    const me = req.user._id;
    const { text } = req.body || {};
    if (!text || !String(text).trim()) return res.status(400).json({ success: false, message: 'Text required' });
    const thread = await LinkweeDMThread.findById(req.params.threadId);
    if (!thread) return res.status(404).json({ success: false, message: 'Thread not found' });
    if (!thread.participants.some((p) => String(p) === String(me))) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    const msg = await LinkweeDMMessage.create({ thread: thread._id, sender: me, text: String(text).trim() });
    thread.lastMessageAt = new Date();
    await thread.save();
    const populated = await msg.populate('sender', 'username profile.name');
    res.status(201).json({ success: true, data: { message: populated } });
  } catch (e) {
    console.error('DM send message error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Clear all posts (admin only)
router.delete('/posts/clear-all', authenticateToken, async (req, res) => {
  try {
    if (req.user.userType !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    // Delete all posts and their associated comments
    const posts = await LinkweePost.find();
    const postIds = posts.map(p => p._id);
    
    await LinkweeComment.deleteMany({ post: { $in: postIds } });
    await LinkweePost.deleteMany({});
    
    res.json({ success: true, message: 'All posts cleared', data: { deletedPosts: posts.length } });
  } catch (e) {
    console.error('Clear posts error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create post (student/faculty)
router.post('/posts', authenticateToken, async (req, res) => {
  try {
    if (!canCreateContent(req.user)) {
      return res.status(403).json({ success: false, message: 'Only students or faculty can post' });
    }
    const { imageUrl, caption } = req.body || {};
    if (!imageUrl) return res.status(400).json({ success: false, message: 'imageUrl is required' });
    const post = new LinkweePost({ imageUrl, caption, createdBy: req.user._id });
    await post.save();
    const populated = await post.populate('createdBy', 'username userType profile.name');
    res.status(201).json({ success: true, message: 'Post created', data: { post: populated } });
  } catch (e) {
    console.error('Create post error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Like a post
router.post('/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const post = await LinkweePost.findById(id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    const userId = String(req.user._id);
    if (!Array.isArray(post.likes)) post.likes = [];
    if (!post.likes.some((u) => String(u) === userId)) {
      post.likes.push(req.user._id);
      await post.save();
    }
    res.json({ success: true, message: 'Liked', data: { likesCount: post.likes.length } });
  } catch (e) {
    console.error('Like post error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Unlike a post
router.delete('/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const post = await LinkweePost.findById(id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    const userId = String(req.user._id);
    post.likes = (post.likes || []).filter((u) => String(u) !== userId);
    await post.save();
    res.json({ success: true, message: 'Unliked', data: { likesCount: post.likes.length } });
  } catch (e) {
    console.error('Unlike post error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// COMMENTS
// List comments for a post, nested by parent
router.get('/posts/:postId/comments', authenticateToken, async (req, res) => {
  try {
    const { postId } = req.params;
    const comments = await LinkweeComment.find({ post: postId })
      .populate('createdBy', 'username userType profile.name')
      .sort({ createdAt: 1 });
    res.json({ success: true, data: { comments } });
  } catch (e) {
    console.error('List comments error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add comment to a post (any authenticated)
router.post('/posts/:postId/comments', authenticateToken, async (req, res) => {
  try {
    const { postId } = req.params;
    const { text, parentComment } = req.body || {};
    if (!text) return res.status(400).json({ success: false, message: 'text is required' });
    const comment = new LinkweeComment({ post: postId, text, parentComment: parentComment || null, createdBy: req.user._id });
    await comment.save();
    const populated = await comment.populate('createdBy', 'username userType profile.name');
    res.status(201).json({ success: true, message: 'Comment added', data: { comment: populated } });
  } catch (e) {
    console.error('Add comment error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// MESSAGES (student broadcast with replies by students)
// List all messages (visible to all users)
router.get('/messages', authenticateToken, async (req, res) => {
  try {
    const messages = await LinkweeMessage.find()
      .populate('createdBy', 'username userType profile.name')
      .sort({ createdAt: 1 });
    res.json({ success: true, data: { messages } });
  } catch (e) {
    console.error('List messages error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create a message (student only primary posts, any student can reply via parentMessage)
router.post('/messages', authenticateToken, async (req, res) => {
  try {
    const { text, parentMessage } = req.body || {};
    if (!text) return res.status(400).json({ success: false, message: 'text is required' });

    // Primary thread creation restricted to students; replies also by students per requirement
    if (req.user.userType !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can post or reply to messages' });
    }

    const message = new LinkweeMessage({ text, parentMessage: parentMessage || null, createdBy: req.user._id });
    await message.save();
    const populated = await message.populate('createdBy', 'username userType profile.name');
    res.status(201).json({ success: true, message: 'Message posted', data: { message: populated } });
  } catch (e) {
    console.error('Create message error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Test route to check uploads directory structure
router.get('/test-upload', (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const uploadsDir = path.join(__dirname, '../uploads');
  
  const listFiles = (dir, baseDir = '') => {
    const files = [];
    try {
      const items = fs.readdirSync(dir);
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const relativePath = path.join(baseDir, item);
        if (fs.statSync(fullPath).isDirectory()) {
          files.push({
            type: 'directory',
            name: item,
            path: relativePath.replace(/\\/g, '/'),
            children: listFiles(fullPath, relativePath)
          });
        } else {
          files.push({
            type: 'file',
            name: item,
            path: relativePath.replace(/\\/g, '/'),
            url: `/uploads/${relativePath.replace(/\\/g, '/')}`,
            size: fs.statSync(fullPath).size
          });
        }
      }
    } catch (err) {
      console.error('Error listing files:', err);
    }
    return files;
  };
  
  try {
    const structure = listFiles(uploadsDir);
    res.json({
      success: true,
      uploadsDir,
      structure
    });
  } catch (err) {
    res.json({
      success: false,
      error: err.message,
      uploadsDir
    });
  }
});

module.exports = router;

// Uploads -> store in file system
const fs = require('fs');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Create organized directory structure: uploads/linkwee/YYYY/MM/
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    
    const uploadsDir = path.join(__dirname, '../uploads/linkwee', String(year), month);
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const base = path.basename(file.originalname || 'upload', ext).replace(/[^a-z0-9_-]/gi, '_');
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);
    cb(null, `${timestamp}_${randomId}_${base}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if ((file.mimetype || '').startsWith('image/')) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  },
});

router.post('/uploads', authenticateToken, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err.message === 'File too large') {
        return res.status(413).json({ success: false, message: 'Image too large (max 15MB)' });
      }
      return res.status(400).json({ success: false, message: err.message || 'Upload failed' });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    
    // Get the relative path from the uploads directory
    const uploadsRoot = path.join(__dirname, '../uploads');
    const relativePath = path.relative(uploadsRoot, req.file.path);
    const imageUrl = `/uploads/${relativePath.replace(/\\/g, '/')}`;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const absoluteUrl = `${baseUrl}${imageUrl}`;
    
    console.log('File uploaded:', {
      filename: req.file.filename,
      path: req.file.path,
      relativePath,
      imageUrl,
      absoluteUrl,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
    
    res.status(201).json({ 
      success: true, 
      message: 'Uploaded successfully', 
      data: { 
        imageUrl, 
        absoluteUrl, 
        filename: req.file.filename,
        path: relativePath
      } 
    });
  } catch (e) {
    console.error('Upload error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});
