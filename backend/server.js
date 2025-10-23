const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const applicationRoutes = require('./routes/applications');
const adminRoutes = require('./routes/admin');
const notesRoutes = require('./routes/notes');
const linkweeRoutes = require('./routes/linkwee');

const app = express();

// Security middleware with relaxed CSP for images and cross-origin resources
app.use('/uploads', (req, res, next) => {
  // Skip helmet for uploads to avoid CORS conflicts
  next();
});

app.use('/api/file', (req, res, next) => {
  // Skip helmet for file API to avoid CORS conflicts
  next();
});

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      ...helmet.contentSecurityPolicy.getDefaultDirectives(),
      "img-src": ["'self'", "data:", "http:", "https:"],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Handle preflight OPTIONS requests BEFORE CORS middleware
app.options('/uploads/*', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Max-Age', '86400');
  res.sendStatus(200);
});

app.options('/api/file/*', (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Max-Age', '86400');
  res.sendStatus(200);
});

// CORS configuration
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5001',
    'http://localhost:5173', 
    'http://10.0.21.32:3001',
    // Vite default port
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static uploads directory with organized structure
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}


// Serve static files from uploads directory with CORS headers
app.use('/uploads', (req, res, next) => {
  // Set comprehensive CORS headers
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Expose-Headers', '*');
  
  next();
}, express.static(uploadsDir, {
  maxAge: '1y', // Cache for 1 year
  etag: true,
  lastModified: true
}));

// Add specific file serving route with better error handling
app.get('/uploads/*', (req, res, next) => {
  const filePath = path.join(uploadsDir, req.params[0]);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ 
      error: 'File not found',
      path: req.params[0]
    });
  }
  
  // Set comprehensive CORS headers
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  res.header('Cross-Origin-Embedder-Policy', 'unsafe-none');
  
  // Remove conflicting headers that might be set by helmet
  res.removeHeader('Cross-Origin-Opener-Policy');
  
  // Let express.static handle the actual file serving
  next();
});


// API endpoint for serving images as base64 data URLs (CORS-free)
app.get('/api/image-base64/*', (req, res) => {
  const filePath = path.join(uploadsDir, req.params[0]);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ 
      error: 'File not found',
      path: req.params[0]
    });
  }
  
  try {
    // Get file extension for MIME type
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml'
    };
    
    const mimeType = mimeTypes[ext] || 'image/jpeg';
    
    // Read file and convert to base64
    const fileBuffer = fs.readFileSync(filePath);
    const base64Data = fileBuffer.toString('base64');
    const dataUrl = `data:${mimeType};base64,${base64Data}`;
    
    // Return JSON response with base64 data
    res.json({
      success: true,
      dataUrl: dataUrl,
      mimeType: mimeType,
      size: fileBuffer.length,
      filename: path.basename(filePath)
    });
    
  } catch (error) {
    console.error('Error converting image to base64:', error);
    res.status(500).json({
      error: 'Failed to convert image to base64',
      message: error.message
    });
  }
});

// Alternative API endpoint for serving files with explicit CORS (fallback)
app.get('/api/file/*', (req, res) => {
  const filePath = path.join(uploadsDir, req.params[0]);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ 
      error: 'File not found',
      path: req.params[0]
    });
  }
  
  // Set all necessary CORS headers
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  
  // Get file stats for proper headers
  const stats = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  
  // Set content type based on extension
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml'
  };
  
  res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
  res.setHeader('Content-Length', stats.size);
  res.setHeader('Cache-Control', 'public, max-age=31536000');
  
  // Stream the file
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);
});

// Add a route to list uploaded files (for debugging)
app.get('/api/uploads/list', (req, res) => {
  const listFiles = (dir, baseDir = '') => {
    const files = [];
    try {
      const items = fs.readdirSync(dir);
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const relativePath = path.join(baseDir, item);
        if (fs.statSync(fullPath).isDirectory()) {
          files.push(...listFiles(fullPath, relativePath));
        } else {
          files.push({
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
  
  const files = listFiles(uploadsDir);
  res.json({ success: true, files, total: files.length });
});

// MongoDB connection (optional for development)
let isMongoConnected = false;
console.log(process.env.MONGODB_URI);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fisat_db')
.then(() => {
  console.log('✅ Connected to MongoDB');
  isMongoConnected = true;
})
.catch((error) => {
  console.warn('⚠️  MongoDB connection failed - running in mock mode:', error.message);
  console.log('💡 To use full functionality, start MongoDB or use MongoDB Atlas');
  isMongoConnected = false;
});

// MongoDB connection event handlers
mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB connected');
  isMongoConnected = true;
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
  isMongoConnected = false;
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
  isMongoConnected = false;
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/linkwee', linkweeRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'FISAT Backend Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      connected: mongoose.connection.readyState === 1,
      status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      mockMode: mongoose.connection.readyState !== 1
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`🚀 FISAT Backend Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
});
