# Survey Backend with Express.js

A complete Express.js backend for handling survey form submissions with file uploads, GPS location tracking, database storage, and email notifications.

## Features

- ✅ Express.js server with CORS support
- ✅ File upload handling with Multer (images only, 5MB limit)
- ✅ SQLite database for storing survey responses
- ✅ GPS location capture and storage
- ✅ Email notifications with Nodemailer
- ✅ Static file serving for frontend
- ✅ RESTful API endpoints
- ✅ Error handling and validation

## Setup Instructions

### 1. Install Dependencies

Navigate to the backend directory and install the required packages:

```bash
cd backend
npm install
```

### 2. Configure Email Settings

You need to configure your email settings for notifications. You have two options:

#### Option A: Environment Variables (Recommended)
Create a `.env` file in the backend directory:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
PORT=6000
```

#### Option B: Direct Configuration
Edit the `config.js` file and update the email settings:

```javascript
email: {
    service: 'gmail',
    user: 'your-email@gmail.com',
    pass: 'your-app-password'
}
```

### 3. Gmail Setup (if using Gmail)

1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Use this password in your configuration

### 4. Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:6000`

## API Endpoints

### POST /submit-survey
Submit a survey form with file upload and GPS location.

**Form Data:**
- `userName` (string): User's name
- `city` (string): User's city
- `area` (string): User's area
- `pincode` (string): User's pincode
- `accessWater` (string): Water access response
- `sourceWater` (string): Water source response
- `treatWater` (string): Water treatment response
- `toiletAccess` (string): Toilet access response
- `handwashing` (string): Handwashing facility response
- `illness` (string): Illness experience response
- `challenges` (string): Challenges faced
- `photoUpload` (file): Optional image file
- `latitude` (number): GPS latitude
- `longitude` (number): GPS longitude

**Response:**
```json
{
  "success": true,
  "message": "Survey submitted successfully",
  "surveyId": 123
}
```

### GET /api/surveys
Get all survey responses (for admin purposes).

### GET /api/surveys/:id
Get a specific survey response by ID.

## File Structure

```
backend/
├── server.js          # Main Express server
├── config.js          # Configuration settings
├── package.json       # Dependencies and scripts
├── uploads/           # Directory for uploaded files (auto-created)
└── survey.db          # SQLite database (auto-created)

frontend/
├── index.html         # Survey form
├── css/style.css      # Styling
└── js/script.js       # Frontend JavaScript
```

## Database Schema

The SQLite database includes a `survey_responses` table with the following fields:

- `id` (INTEGER PRIMARY KEY)
- `name` (TEXT)
- `email` (TEXT)
- `city` (TEXT)
- `area` (TEXT)
- `pincode` (TEXT)
- `accessWater` (TEXT)
- `sourceWater` (TEXT)
- `treatWater` (TEXT)
- `toiletAccess` (TEXT)
- `handwashing` (TEXT)
- `illness` (TEXT)
- `challenges` (TEXT)
- `imagePath` (TEXT)
- `latitude` (REAL)
- `longitude` (REAL)
- `submittedAt` (DATETIME)

## Email Notifications

When a survey is submitted, an email notification is sent containing:
- Survey ID and user information
- All survey responses
- GPS coordinates
- Attached image (if provided)
- Submission timestamp

## File Upload

- Maximum file size: 5MB
- Allowed file types: Images only (JPEG, PNG, GIF, WebP)
- Files are stored in the `/uploads` directory
- Unique filenames are generated to prevent conflicts

## Error Handling

The server includes comprehensive error handling for:
- File upload errors (size limits, file type validation)
- Database errors
- Email sending failures
- GPS location errors
- Form validation errors

## Security Features

- File type validation for uploads
- File size limits
- SQL injection protection with prepared statements
- CORS configuration
- Input validation and sanitization

## Testing

1. Start the server: `npm start`
2. Open `http://localhost:6000` in your browser
3. Fill out the survey form
4. Submit the form
5. Check your email for the notification
6. Verify the data is stored in the database

## Troubleshooting

### Common Issues:

1. **Email not sending**: Check your email credentials and app password
2. **File upload fails**: Ensure the uploads directory exists and has write permissions
3. **GPS not working**: Check browser permissions for location access
4. **Database errors**: Ensure SQLite is properly installed

### Logs:
Check the console output for detailed error messages and debugging information.

