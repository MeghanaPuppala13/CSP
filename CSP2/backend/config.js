// Configuration file for the survey backend
module.exports = {
    // Email configuration
    email: {
        service: 'gmail', // Change to your preferred email service
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    },
    
    // Server configuration
    port: process.env.PORT || 6000,
    
    // File upload configuration
    uploads: {
        maxFileSize: 5 * 1024 * 1024, // 5MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    },
    
    // Database configuration
    database: {
        filename: 'survey.db'
    }
};

