const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 5001;

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Simple file-based storage
const DATA_FILE = path.join(__dirname, 'data.json');

// Initialize data file if it doesn't exist
const initializeData = async () => {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initialData = {
      applications: [],
      users: [
        {
          id: 'admin1',
          username: 'admin',
          password: 'admin123',
          email: 'admin@fisat.ac.in',
          userType: 'admin'
        }
      ]
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
    console.log('📄 Created initial data file');
  }
};

// Read data from file
const readData = async () => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading data:', error);
    return { applications: [], users: [] };
  }
};

// Write data to file
const writeData = async (data) => {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing data:', error);
  }
};

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'FISAT Backend Server is running (Simple Mode)',
    timestamp: new Date().toISOString(),
    environment: 'development'
  });
});

// Auth endpoints
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const data = await readData();
  
  const user = data.users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token: 'mock-jwt-token',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          userType: user.userType,
          profile: {},
          lastLogin: new Date().toISOString()
        }
      }
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// Applications endpoints
app.post('/api/applications/submit', async (req, res) => {
  const data = await readData();
  const applicationId = `APP${Date.now()}`;
  
  const newApplication = {
    _id: applicationId,
    applicationId,
    ...req.body,
    status: 'pending',
    submittedAt: new Date().toISOString()
  };
  
  data.applications.push(newApplication);
  await writeData(data);
  
  res.json({
    success: true,
    message: 'Application submitted successfully',
    data: { applicationId }
  });
});

// Admin endpoints
app.get('/api/admin/applications', async (req, res) => {
  const data = await readData();
  
  res.json({
    success: true,
    data: {
      applications: data.applications,
      pagination: {
        total: data.applications.length,
        page: 1,
        limit: 50,
        pages: 1
      }
    }
  });
});

app.put('/api/admin/applications/:id/approve', async (req, res) => {
  const { id } = req.params;
  const data = await readData();
  
  const appIndex = data.applications.findIndex(app => app._id === id);
  if (appIndex !== -1) {
    data.applications[appIndex].status = 'approved';
    data.applications[appIndex].reviewedAt = new Date().toISOString();
    data.applications[appIndex].reviewedBy = 'admin';
    
    // Generate mock credentials
    data.applications[appIndex].credentials = {
      username: `user${Date.now()}`,
      password: 'temp123'
    };
    
    await writeData(data);
    
    res.json({
      success: true,
      message: 'Application approved successfully'
    });
  } else {
    res.status(404).json({
      success: false,
      message: 'Application not found'
    });
  }
});

app.put('/api/admin/applications/:id/reject', async (req, res) => {
  const { id } = req.params;
  const data = await readData();
  
  const appIndex = data.applications.findIndex(app => app._id === id);
  if (appIndex !== -1) {
    data.applications[appIndex].status = 'rejected';
    data.applications[appIndex].reviewedAt = new Date().toISOString();
    data.applications[appIndex].reviewedBy = 'admin';
    
    await writeData(data);
    
    res.json({
      success: true,
      message: 'Application rejected successfully'
    });
  } else {
    res.status(404).json({
      success: false,
      message: 'Application not found'
    });
  }
});

app.put('/api/admin/applications/:id/shortlist', async (req, res) => {
  const { id } = req.params;
  const data = await readData();
  
  const appIndex = data.applications.findIndex(app => app._id === id);
  if (appIndex !== -1) {
    data.applications[appIndex].status = 'shortlisted';
    data.applications[appIndex].reviewedAt = new Date().toISOString();
    data.applications[appIndex].reviewedBy = 'admin';
    
    await writeData(data);
    
    res.json({
      success: true,
      message: 'Application shortlisted successfully'
    });
  } else {
    res.status(404).json({
      success: false,
      message: 'Application not found'
    });
  }
});

// Start server
const startServer = async () => {
  await initializeData();
  
  app.listen(PORT, () => {
    console.log(`🚀 FISAT Simple Backend Server running on port ${PORT}`);
    console.log(`📊 Environment: development (File-based storage)`);
    console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📄 Data stored in: ${DATA_FILE}`);
  });
};

startServer().catch(console.error);
