const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/auth');
const invoiceRoutes = require('./routes/invoices');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Ensure DB connection for every API request (Vercel serverless friendly)
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await connectDB();
    return next();
  } catch (err) {
    console.error('MongoDB connection error:', err);
    return res.status(500).json({
      message: 'Database connection failed. Check MONGODB_URI configuration.',
    });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    return res.json({ ok: true, db: 'connected', service: 'quick-bill-api' });
  } catch (err) {
    return res.status(500).json({ ok: false, db: 'error', message: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);

module.exports = app;
