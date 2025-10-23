# Email Configuration Setup


## Overview
When an admin approves an application, the system automatically sends a professional email to the applicant containing their generated username and password.

## Setup Instructions

### 1. Configure Environment Variables
Copy `.env.example` to `.env` in the backend directory and update the email settings:

```bash
cd backend
cp .env.example .env
```

### 2. Gmail Configuration (Recommended)
Update your `.env` file with:

```env
EMAIL_USER=@gmail.com
EMAIL_PASS=your_gmail_app_password
```

### 3. Generate Gmail App Password
1. Go to [Google Account Settings](https://myaccount.google.com)
2. Navigate to **Security** → **2-Step Verification**
3. Go to **App passwords**
4. Generate a new app password for "Mail"
5. Use this 16-character password in your `.env` file

### 4. Alternative Email Providers
To use other email providers, modify `backend/services/emailService.js`:

```javascript
// For Outlook/Hotmail
service: 'hotmail'

// For Yahoo
service: 'yahoo'

// For custom SMTP
host: 'your-smtp-server.com',
port: 587,
secure: false
```

## Testing Email Configuration

### API Endpoint
Test your email setup using the admin test endpoint:

```bash
POST /api/admin/test-email
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "testEmail": "test@example.com"
}
```

### Using Postman
1. Login as admin to get auth token
2. Use the test email endpoint with your email
3. Check if you receive the test approval email

## Email Template Features

The approval email includes:
- **Professional Design**: Gradient header with FISAT branding
- **Credentials Display**: Username and password in highlighted boxes
- **Security Notes**: Instructions to change password on first login
- **Direct Login Link**: Button linking to the frontend portal
- **Responsive Layout**: Works on desktop and mobile devices

## Troubleshooting

### Common Issues

1. **"Invalid login" error**
   - Ensure 2-Step Verification is enabled on Gmail
   - Use App Password, not regular password
   - Check EMAIL_USER and EMAIL_PASS in .env

2. **"Connection timeout" error**
   - Check internet connection
   - Verify SMTP settings for your provider
   - Try different port (587 or 465)

3. **Email not received**
   - Check spam/junk folder
   - Verify recipient email address
   - Test with different email provider

### Debug Logs
Check backend console for email sending logs:
- Success: "Approval email sent to user@example.com"
- Failure: "Failed to send approval email: [error details]"

## Security Notes

- App passwords are safer than regular passwords
- Emails are sent asynchronously (won't block approval process)
- Passwords are not logged or stored in plain text
- Email failures don't prevent application approval

## Production Considerations

1. **Use Environment Variables**: Never commit email credentials to version control
2. **Rate Limiting**: Consider email rate limits for bulk approvals
3. **Email Service**: Use professional email service (SendGrid, AWS SES) for production
4. **Monitoring**: Set up email delivery monitoring and alerts
