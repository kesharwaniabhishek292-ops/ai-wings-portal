const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const authMiddleware = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for Vite frontend
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Setup uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static uploads
app.use('/uploads', express.static(uploadsDir));

// Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Helper for JSON read/write
const readData = (filename) => {
  const filePath = path.join(__dirname, 'data', filename);
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    return [];
  }
};

const writeData = (filename, data) => {
  const filePath = path.join(__dirname, 'data', filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
};

// --- AUTH ROUTE ---
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'aiwings_admin' && password === 'ggct2025') {
    const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return res.json({ token });
  }
  return res.status(401).json({ message: 'Invalid credentials' });
});

// --- ALERTS ROUTES ---
app.get('/api/alerts', (req, res) => {
  res.json(readData('alerts.json'));
});

app.post('/api/alerts', authMiddleware, (req, res) => {
  const { title, message, date } = req.body;
  const alerts = readData('alerts.json');
  const newAlert = { id: Date.now(), title, message, date: date || new Date().toISOString() };
  alerts.push(newAlert);
  writeData('alerts.json', alerts);
  res.status(201).json(newAlert);
});

app.delete('/api/alerts/:id', authMiddleware, (req, res) => {
  const alerts = readData('alerts.json');
  const newAlerts = alerts.filter(a => a.id.toString() !== req.params.id);
  writeData('alerts.json', newAlerts);
  res.json({ message: 'Deleted successfully' });
});

// --- EVENTS ROUTES ---
app.get('/api/events', (req, res) => {
  const events = readData('events.json');
  const sortedEvents = events.sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json(sortedEvents);
});

app.post('/api/events', authMiddleware, upload.array('images'), (req, res) => {
  const { title, date, description, isUpcoming } = req.body;
  
  // Handle parsing string boolean from FormData
  const isUpcomingBool = isUpcoming === 'true' || isUpcoming === true;
  
  // Extract filenames from uploaded files
  const imagePaths = req.files ? req.files.map(file => file.filename) : [];

  const events = readData('events.json');
  const newEvent = { 
    id: Date.now(), 
    title, 
    date, 
    description, 
    isUpcoming: isUpcomingBool,
    imagePaths 
  };
  events.push(newEvent);
  writeData('events.json', events);
  res.status(201).json(newEvent);
});

app.delete('/api/events/:id', authMiddleware, (req, res) => {
  const events = readData('events.json');
  const newEvents = events.filter(a => a.id.toString() !== req.params.id);
  // Ideally, we would also delete the associated image files here using fs.unlink
  writeData('events.json', newEvents);
  res.json({ message: 'Deleted successfully' });
});

// --- ACHIEVEMENTS ROUTES ---
app.get('/api/achievements', (req, res) => {
  res.json(readData('achievements.json'));
});

app.post('/api/achievements', authMiddleware, (req, res) => {
  const { title, description, date } = req.body;
  const achievements = readData('achievements.json');
  const newAchievement = { id: Date.now(), title, description, date };
  achievements.push(newAchievement);
  writeData('achievements.json', achievements);
  res.status(201).json(newAchievement);
});

app.delete('/api/achievements/:id', authMiddleware, (req, res) => {
  const achievements = readData('achievements.json');
  const newAchievements = achievements.filter(a => a.id.toString() !== req.params.id);
  writeData('achievements.json', newAchievements);
  res.json({ message: 'Deleted successfully' });
});

// --- MEMBERS ROUTES ---
app.get('/api/members', (req, res) => {
  res.json(readData('members.json'));
});

app.post('/api/members', authMiddleware, (req, res) => {
  const { name, role, photoUrl, memberType } = req.body;
  const members = readData('members.json');
  const newMember = { id: Date.now(), name, role, photoUrl, memberType };
  members.push(newMember);
  writeData('members.json', members);
  res.status(201).json(newMember);
});

app.delete('/api/members/:id', authMiddleware, (req, res) => {
  const members = readData('members.json');
  const newMembers = members.filter(a => a.id.toString() !== req.params.id);
  writeData('members.json', newMembers);
  res.json({ message: 'Deleted successfully' });
});

// --- NEWSLETTER ROUTE ---
app.post('/api/newsletter', async (req, res) => {
  const { submitterName, submitterEmail, activityTitle, description } = req.body;

  let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: `"${submitterName}" <${submitterEmail}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `New Newsletter Submission: ${activityTitle}`,
      text: `Submitter Name: ${submitterName}\nEmail: ${submitterEmail}\nActivity: ${activityTitle}\n\nDescription:\n${description}`,
    });
    res.json({ message: 'Submission successful' });
  } catch (err) {
    console.error('Email error:', err);
    res.status(500).json({ message: 'Failed to send submission' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
