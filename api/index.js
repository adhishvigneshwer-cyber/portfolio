require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const db = require('../db/database');

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        frameSrc: ["'self'"],
        objectSrc: ["'self'"],
        connectSrc: ["'self'"]
      }
    }
  })
);

app.use(cors());
app.use(express.json({ limit: '100kb' }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many messages sent from this IP. Please wait 15 minutes before trying again.'
  }
});

function requireAdminToken(req, res, next) {
  const configuredToken = process.env.ADMIN_TOKEN;
  if (!configuredToken) {
    return res.status(403).json({
      error: 'Admin write endpoints are disabled until ADMIN_TOKEN is configured in environment variables.'
    });
  }
  const provided = req.get('x-admin-token');
  if (!provided || provided !== configuredToken) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing x-admin-token.' });
  }
  return next();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

app.get('/api/health', async (_req, res) => {
  const payload = await db.getPortfolioPayload();
  res.json({
    status: 'ok',
    dataSource: payload.source,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/portfolio', async (_req, res) => {
  try {
    const payload = await db.getPortfolioPayload();
    res.json(payload);
  } catch (err) {
    console.error('GET /api/portfolio error:', err);
    res.status(500).json({ error: 'Failed to load portfolio data.' });
  }
});

app.get('/api/projects', async (req, res) => {
  try {
    const projects = await db.getProjects();
    const category = typeof req.query.category === 'string' ? req.query.category.trim().toLowerCase() : '';
    const filtered =
      category && category !== 'all'
        ? projects.filter((p) => p.category.toLowerCase() === category)
        : projects;
    res.json({ projects: filtered });
  } catch (err) {
    console.error('GET /api/projects error:', err);
    res.status(500).json({ error: 'Failed to fetch projects.' });
  }
});

app.post('/api/projects', requireAdminToken, async (req, res) => {
  try {
    const { title, category, description } = req.body || {};
    if (!title || !category || !description) {
      return res.status(400).json({ error: 'title, category, and description are required.' });
    }
    const created = await db.addProject(req.body);
    return res.status(201).json({ project: created });
  } catch (err) {
    console.error('POST /api/projects error:', err);
    return res.status(500).json({ error: 'Failed to create project.' });
  }
});

app.get('/api/certifications', async (_req, res) => {
  try {
    const certifications = await db.getCertifications();
    res.json({ certifications });
  } catch (err) {
    console.error('GET /api/certifications error:', err);
    res.status(500).json({ error: 'Failed to fetch certifications.' });
  }
});

app.post('/api/certifications', requireAdminToken, async (req, res) => {
  try {
    const { title, issuer, completion_date } = req.body || {};
    if (!title || !issuer || !completion_date) {
      return res.status(400).json({ error: 'title, issuer, and completion_date are required.' });
    }
    const created = await db.addCertification(req.body);
    return res.status(201).json({ certification: created });
  } catch (err) {
    console.error('POST /api/certifications error:', err);
    return res.status(500).json({ error: 'Failed to add certification.' });
  }
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    const { name, email, subject, message, website, formLoadedAt } = req.body || {};

    // Honeypot check: bots often auto-fill hidden fields
    if (typeof website === 'string' && website.trim().length > 0) {
      return res.status(200).json({ ok: true, message: 'Message received.' });
    }

    // Time-trap check: reject ultra-fast automated submissions (< 1.5s)
    if (typeof formLoadedAt === 'number' && Date.now() - formLoadedAt < 1500) {
      return res.status(400).json({ error: 'Submission was too fast. Please wait a moment and try again.' });
    }

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({ error: 'Please enter your name (2–120 characters).' });
    }
    if (!isValidEmail(cleanEmail) || cleanEmail.length > 180) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (cleanSubject.length < 3 || cleanSubject.length > 200) {
      return res.status(400).json({ error: 'Please enter a subject (3–200 characters).' });
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
      return res.status(400).json({ error: 'Please enter a message (10–3000 characters).' });
    }

    const saved = await db.saveContactMessage({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
      ipAddress: req.ip
    });

    return res.status(201).json({
      ok: true,
      message: 'Thank you for reaching out! Your message has been recorded.',
      id: saved.id,
      storedIn: saved.storedIn
    });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return res.status(500).json({ error: 'Unable to send message right now. Please try again later.' });
  }
});

const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found.' });
  }
  return res.sendFile(path.join(publicDir, 'index.html'));
});

module.exports = app;
