# FISAT Backend Server

A robust Node.js/Express backend server for the FISAT College website with MongoDB integration.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Application Management**: Complete student and faculty application workflow
- **Email Integration**: Automated credential delivery via email
- **MongoDB Integration**: Scalable database with proper indexing
- **Security**: Helmet, rate limiting, input validation, password hashing
- **RESTful APIs**: Well-structured API endpoints with proper error handling

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Gmail account (for email service)

### Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Create Admin User**
   ```bash
   node scripts/seedAdmin.js
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

### Environment Variables

```env
# Database
MONGODB_URI=mongodb://localhost:27017/fisat_db

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@fisat.ac.in

# CORS
FRONTEND_URL=http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user
- `PUT /api/auth/change-password` - Change password

### Applications (Public)
- `POST /api/applications/submit` - Submit application
- `GET /api/applications/status/:id` - Check status
- `POST /api/applications/my-applications` - Get user's applications

### Admin (Protected)
- `GET /api/admin/applications` - List all applications
- `GET /api/admin/applications/:id` - Get application details
- `PUT /api/admin/applications/:id/approve` - Approve application
- `PUT /api/admin/applications/:id/reject` - Reject application
- `PUT /api/admin/applications/:id/shortlist` - Shortlist faculty
- `GET /api/admin/dashboard-stats` - Dashboard statistics

## Database Schema

### User Model
```javascript
{
  username: String (unique),
  password: String (hashed),
  email: String (unique),
  userType: ['admin', 'student', 'faculty'],
  profile: {
    name: String,
    phone: String,
    // Type-specific fields...
  },
  isActive: Boolean,
  createdAt: Date,
  lastLogin: Date
}
```

### Application Model
```javascript
{
  applicationId: String (unique),
  type: ['student', 'faculty'],
  status: ['pending', 'approved', 'rejected', 'shortlisted'],
  email: String,
  phone: String,
  whyFisat: String,
  studentData: { /* student fields */ },
  facultyData: { /* faculty fields */ },
  credentials: {
    username: String,
    password: String,
    generatedAt: Date
  },
  reviewedBy: ObjectId,
  reviewedAt: Date,
  submittedAt: Date
}
```

## Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: express-validator
- **CORS Protection**: Configurable origins
- **Helmet**: Security headers
- **Unique Credentials**: Collision-free generation

## Email Templates

Professional HTML email templates for:
- **Student Welcome**: Admission approval with credentials
- **Faculty Welcome**: Faculty approval with portal access
- **Status Updates**: Application status notifications

## Development

### Scripts
- `npm start` - Production server
- `npm run dev` - Development with nodemon
- `node scripts/seedAdmin.js` - Create admin user

### Testing API
```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"ADMIN001","password":"admin123"}'
```

## Deployment

### MongoDB Atlas Setup
1. Create cluster at mongodb.com
2. Get connection string
3. Update MONGODB_URI in .env

### Email Setup (Gmail)
1. Enable 2-factor authentication
2. Generate app password
3. Use app password in EMAIL_PASS

### Production Deployment
1. Set NODE_ENV=production
2. Use strong JWT_SECRET
3. Configure proper CORS origins
4. Set up SSL/HTTPS
5. Use PM2 for process management

## Error Handling

- Structured error responses
- Validation error details
- Development stack traces
- Production-safe error messages

## Monitoring

- Console logging for key operations
- Email delivery confirmations
- Database connection status
- API request logging

## Contributing

1. Follow existing code structure
2. Add proper error handling
3. Include input validation
4. Update documentation
5. Test all endpoints

## License

MIT License - See LICENSE file for details
