// ------------------ Load environment variables ------------------
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const cors = require('cors');
const fs = require('fs');

const app = express();

// ------------------ Environment Variables ------------------
const PORT = process.env.PORT || 5000;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;

// Validate email credentials
if (!EMAIL_USER || !EMAIL_PASS) {
    console.warn('⚠️ WARNING: EMAIL_USER or EMAIL_PASS not set! Emails will not work.');
} else {
    console.log('✅ Email credentials loaded from .env');
}

console.log(`Environment check complete. Server starting on port ${PORT}...`);

// ------------------ Middleware ------------------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ------------------ Uploads Folder ------------------
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ------------------ Multer Configuration ------------------
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are allowed!'), false);
    }
});

// ------------------ SQLite Database ------------------
const db = new sqlite3.Database('survey.db', (err) => {
    if (err) {
        console.error('❌ Database connection error:', err.message);
        process.exit(1);
    } else {
        console.log('✅ Connected to SQLite database');
    }
});

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS survey_responses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age INTEGER,
            gender TEXT,
            email TEXT,
            accessWater TEXT,
            sourceWater TEXT,
            treatWater TEXT,
            toiletAccess TEXT,
            handwashing TEXT,
            illness TEXT,
            challenges TEXT,
            imagePath TEXT,
            latitude REAL,
            longitude REAL,
            submittedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('❌ Error creating table:', err.message);
        else console.log('✅ Survey responses table ready');
    });

    // Best-effort migration to ensure new columns exist if DB was created earlier
    db.run('ALTER TABLE survey_responses ADD COLUMN age INTEGER', () => {});
    db.run('ALTER TABLE survey_responses ADD COLUMN gender TEXT', () => {});
});

// ------------------ Nodemailer ------------------
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS
    }
});

transporter.verify()
    .then(() => console.log('✅ Nodemailer ready'))
    .catch(err => console.error('❌ Nodemailer verify error:', err.message));

// ------------------ Static Files ------------------
app.use(express.static(path.join(__dirname, '../frontend')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/index.html')));

// ------------------ Health Check ------------------
app.get('/ping', (req, res) => {
    res.json({ ok: true, message: 'pong' });
});

// ------------------ Submit Survey Route ------------------
app.post('/submit-survey', upload.single('photo'), (req, res) => {
    try {
        const {
            userName, age, gender, email,
            accessWater, sourceWater, treatWater, toiletAccess,
            handwashing, illness, challenges, latitude, longitude
        } = req.body;

        if (!userName || !age || !gender) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const imagePath = req.file ? req.file.path : null;

        const stmt = db.prepare(`
            INSERT INTO survey_responses
            (name, age, gender, email, accessWater, sourceWater, treatWater, toiletAccess,
             handwashing, illness, challenges, imagePath, latitude, longitude)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        stmt.run([
            userName,
            age ? parseInt(age, 10) : null,
            gender || null,
            email || null,
            accessWater || null,
            sourceWater || null,
            treatWater || null,
            toiletAccess || null,
            handwashing || null,
            illness || null,
            challenges || null,
            imagePath,
            latitude ? parseFloat(latitude) : null,
            longitude ? parseFloat(longitude) : null
        ], function (err) {
            stmt.finalize();
            if (err) return res.status(500).json({ success: false, message: 'Database insert failed' });

            const surveyId = this.lastID;

            if (EMAIL_USER && EMAIL_PASS) {
                const attachments = [];
                if (imagePath) {
                    attachments.push({ filename: path.basename(imagePath), path: imagePath });
                }
                const body = `Survey ID: ${surveyId}\nName: ${userName}\nAge: ${age || 'N/A'}\nGender: ${gender || 'N/A'}\nEmail: ${email || 'N/A'}\nQ1 Access Water: ${accessWater || 'N/A'}\nQ2 Source Water: ${sourceWater || 'N/A'}\nQ3 Treat Water: ${treatWater || 'N/A'}\nQ4 Toilet Access: ${toiletAccess || 'N/A'}\nQ5 Handwashing: ${handwashing || 'N/A'}\nQ6 Illness: ${illness || 'N/A'}\nQ7 Challenges: ${challenges || 'N/A'}\nLatitude: ${latitude || 'N/A'}\nLongitude: ${longitude || 'N/A'}`;
                transporter.sendMail({
                    from: EMAIL_USER,
                    to: EMAIL_USER,
                    subject: `New Survey Submission - ${userName}`,
                    text: body,
                    attachments
                }).then(() => console.log('✅ Email sent')).catch(err => console.error('❌ Email failed:', err.message));
            }

            res.json({ success: true, message: 'Survey submitted successfully', surveyId });
        });
    } catch (error) {
        console.error('❌ Survey Processing Error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// ------------------ Error Middleware ------------------
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.message);
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ success: false, message: err.message });
    }
    res.status(500).json({ success: false, message: 'Internal server error' });
});

// ------------------ Start Server ------------------
const server = app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));

server.on('error', err => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Change PORT in .env or free the port.`);
        process.exit(1);
    } else {
        console.error('❌ Server error:', err);
    }
});

// ------------------ Graceful Shutdown ------------------
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.close(err => {
        if (err) console.error('❌ Error closing DB:', err.message);
        else console.log('✅ Database connection closed.');
        process.exit(0);
    });
});
