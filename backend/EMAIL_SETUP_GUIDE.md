# FISAT Email Approval System Setup Guide

## 🚀 System Overview

The FISAT application has a complete email approval system that automatically sends beautiful, professional emails with login credentials when applications are approved by admins.

## 📧 Email Features

### ✅ What's Already Implemented:

1. **Automatic Email Sending**: When admin approves an application, system automatically:
   - Generates unique username and password
   - Creates user account
   - Sends professional welcome email with credentials

2. **Beautiful Email Templates**: 
   - Professional FISAT branding
   - Responsive HTML design
   - Security guidelines
   - Next steps information
   - Contact details

3. **Two Email Services**:
   - `services/emailService.js` - Used by admin approval system
   - `utils/emailService.js` - More detailed templates (alternative)

## 🔧 Current Configuration

The system is configured with:
- **Email Host**: smtp.gmail.com
- **Port**: 587
- **Security**: STARTTLS
- **Username**: jamesakshay02@gmail.com
- **App Password**: vkdennchsgjszozt

## ❌ Authentication Issue

The provided app password `vkdennchsgjszozt` is being rejected by Gmail with error:
```
535-5.7.8 Username and Password not accepted
```

## 🛠️ How to Fix Gmail Authentication

### Option 1: Generate New App Password (Recommended)

1. **Enable 2-Factor Authentication**:
   - Go to Google Account settings
   - Security → 2-Step Verification
   - Enable if not already enabled

2. **Generate App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (custom name)"
   - Enter "FISAT Application System"
   - Copy the 16-character app password
   - Update `EMAIL_PASS` in `.env` file

3. **Update .env file**:
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=jamesakshay02@gmail.com
   EMAIL_PASS=your_new_16_char_app_password
   EMAIL_FROM=jamesakshay02@gmail.com
   ```

### Option 2: Use Different Email Service

If Gmail continues to have issues, you can use:
- **Outlook/Hotmail**: smtp-mail.outlook.com:587
- **Yahoo**: smtp.mail.yahoo.com:587
- **Custom SMTP**: Your organization's email server

## 🧪 Testing the System

### Test Email Configuration:
```bash
node test-admin-email.js
```

### Test via Admin API:
```bash
curl -X POST http://localhost:5001/api/admin/test-email \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{"testEmail": "alfredfrancis0012@gmail.com"}'
```

## 📝 How the Approval Process Works

1. **Admin Reviews Application**:
   - Admin logs into dashboard
   - Views pending applications
   - Clicks "Approve" button

2. **System Automatically**:
   - Generates unique credentials (e.g., FIT2024001, FIT12345)
   - Updates application status to "approved"
   - Creates user account in database
   - Sends email with credentials

3. **User Receives Email**:
   - Professional welcome message
   - Username and password
   - Link to login portal
   - Security guidelines
   - Next steps

## 🎨 Email Template Preview

The approval email includes:
- **Header**: Congratulations message with FISAT branding
- **Credentials Box**: Username and password in highlighted box
- **Security Notes**: Password change instructions
- **Portal Link**: Direct link to login
- **Footer**: FISAT contact information

## 🔗 API Endpoints

- `PUT /api/admin/applications/:id/approve` - Approve application (sends email)
- `POST /api/admin/test-email` - Test email configuration
- `GET /api/admin/applications` - List all applications

## 📋 Next Steps

1. **Fix Gmail Authentication**:
   - Generate new app password
   - Update .env file
   - Test email sending

2. **Test Complete Flow**:
   - Create test application
   - Login as admin
   - Approve application
   - Verify email received

3. **Production Setup**:
   - Use organization email account
   - Set up proper DNS records
   - Configure email monitoring

## 🆘 Troubleshooting

### Common Issues:

1. **"Username and Password not accepted"**:
   - App password expired or incorrect
   - 2FA not enabled on Gmail
   - Using regular password instead of app password

2. **"Connection refused"**:
   - Wrong SMTP host or port
   - Firewall blocking outbound email
   - Network connectivity issues

3. **Email not received**:
   - Check spam/junk folder
   - Verify recipient email address
   - Check email service logs

### Debug Commands:
```bash
# Test email configuration
node test-admin-email.js

# Check environment variables
echo $EMAIL_USER
echo $EMAIL_PASS

# Test SMTP connection
telnet smtp.gmail.com 587
```

## 📞 Support

If you continue to have issues:
1. Verify the app password is correctly generated
2. Try with a different Gmail account
3. Consider using a different email service
4. Check Gmail security settings

The email system is fully implemented and ready - it just needs the correct authentication credentials!
