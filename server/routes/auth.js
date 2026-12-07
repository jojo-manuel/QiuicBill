const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  const secret =
    process.env.JWT_SECRET || 'quickbill_jojo_electronic_super_secret_key_2026';
  return jwt.sign(
    { id: user._id.toString(), username: user.username, role: user.role },
    secret,
    { expiresIn: '30d' }
  );
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const identifier = String(req.body.username || req.body.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: 'Username/email and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        businessDefaults: user.businessDefaults,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        businessDefaults: user.businessDefaults,
      },
    });
  } catch (err) {
    console.error('Get me error:', err);
    return res.status(500).json({ message: 'Failed to load profile.' });
  }
});

// PUT /api/auth/settings
router.put('/settings', authMiddleware, async (req, res) => {
  try {
    const {
      shopName,
      shopPhone,
      technicianName,
      contactNo,
      accountHoldersName,
      accountNo,
      ifscCode,
    } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.businessDefaults = {
      shopName: shopName ?? user.businessDefaults.shopName,
      shopPhone: shopPhone ?? user.businessDefaults.shopPhone,
      technicianName: technicianName ?? user.businessDefaults.technicianName,
      contactNo: contactNo ?? user.businessDefaults.contactNo,
      accountHoldersName:
        accountHoldersName ?? user.businessDefaults.accountHoldersName,
      accountNo: accountNo ?? user.businessDefaults.accountNo,
      ifscCode: ifscCode ?? user.businessDefaults.ifscCode,
    };

    await user.save();
    return res.json({
      message: 'Business defaults updated.',
      businessDefaults: user.businessDefaults,
    });
  } catch (err) {
    console.error('Update settings error:', err);
    return res.status(500).json({ message: 'Failed to update settings.' });
  }
});

// PUT /api/auth/password
router.put('/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        message: 'Current password and new password (min 6 chars) are required.',
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(
      String(currentPassword),
      user.passwordHash
    );
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(String(newPassword), 10);
    await user.save();
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ message: 'Failed to update password.' });
  }
});

module.exports = router;
