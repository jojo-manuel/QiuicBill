const express = require('express');
const Invoice = require('../models/Invoice');
const authMiddleware = require('../middleware/auth');
const { numberToIndianWords } = require('../utils/amountInWords');

const router = express.Router();

router.use(authMiddleware);

function normalizeItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return [];
  }
  return rawItems.map((item, index) => {
    const rate = Number(item.rate) || 0;
    const quantity = Number(item.quantity) || 0;
    const total =
      item.total !== undefined && item.total !== ''
        ? Number(item.total)
        : Math.round(rate * quantity * 100) / 100;
    return {
      itemNo: String(item.itemNo ?? index + 1).trim() || String(index + 1),
      serviceType: String(item.serviceType || '').trim(),
      description: String(item.description || '').trim(),
      rate,
      quantity,
      total,
    };
  });
}

// GET /api/invoices/next-number
router.get('/next-number', async (req, res) => {
  try {
    const latest = await Invoice.findOne({ userId: req.user.id })
      .sort({ invoiceNo: -1, createdAt: -1 })
      .select('invoiceNo')
      .lean();
    const nextNumber = latest ? Number(latest.invoiceNo) + 1 : 1;
    return res.json({ nextNumber });
  } catch (err) {
    console.error('Next invoice number error:', err);
    return res.status(500).json({ message: 'Failed to get next invoice number.' });
  }
});

// GET /api/invoices
router.get('/', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const filter = { userId: req.user.id };

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const numericSearch = Number(search);
      const orClauses = [
        { to: regex },
        { date: regex },
        { technicianName: regex },
        { 'items.serviceType': regex },
      ];
      if (!Number.isNaN(numericSearch)) {
        orClauses.push({ invoiceNo: numericSearch });
      }
      filter.$or = orClauses;
    }

    const invoices = await Invoice.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return res.json({ invoices });
  } catch (err) {
    console.error('List invoices error:', err);
    return res.status(500).json({ message: 'Failed to load invoices.' });
  }
});

// GET /api/invoices/:id
router.get('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).lean();
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }
    return res.json({ invoice });
  } catch (err) {
    console.error('Get invoice error:', err);
    return res.status(500).json({ message: 'Failed to load invoice.' });
  }
});

// POST /api/invoices
router.post('/', async (req, res) => {
  try {
    const items = normalizeItems(req.body.items);
    if (items.length === 0 || items.some((i) => !i.serviceType)) {
      return res.status(400).json({
        message: 'At least one item with a Service Type is required.',
      });
    }

    const totalAmount = items.reduce((sum, item) => sum + item.total, 0);
    const amountInWords =
      String(req.body.amountInWords || '').trim() ||
      numberToIndianWords(totalAmount);

    const invoice = await Invoice.create({
      userId: req.user.id,
      invoiceNo: Number(req.body.invoiceNo) || 1,
      date: String(req.body.date || '').trim(),
      shopName: String(req.body.shopName || '').trim(),
      shopPhone: String(req.body.shopPhone || '').trim(),
      technicianName: String(req.body.technicianName || '').trim(),
      contactNo: String(req.body.contactNo || '').trim(),
      to: String(req.body.to || '').trim(),
      items,
      totalAmount,
      amountInWords,
      includeAccountDetails: req.body.includeAccountDetails !== false,
      accountDetails: {
        accountHoldersName: String(
          req.body.accountDetails?.accountHoldersName || 'Bijo p Xavier'
        ).trim(),
        accountNo: String(
          req.body.accountDetails?.accountNo || '40690101011784'
        ).trim(),
        ifscCode: String(
          req.body.accountDetails?.ifscCode || 'KLGB0040690'
        ).trim(),
      },
    });

    return res.status(201).json({ invoice });
  } catch (err) {
    console.error('Create invoice error:', err);
    return res.status(400).json({
      message: err.message || 'Failed to create invoice.',
    });
  }
});

// PUT /api/invoices/:id
router.put('/:id', async (req, res) => {
  try {
    const items = normalizeItems(req.body.items);
    if (items.length === 0 || items.some((i) => !i.serviceType)) {
      return res.status(400).json({
        message: 'At least one item with a Service Type is required.',
      });
    }

    const totalAmount = items.reduce((sum, item) => sum + item.total, 0);
    const amountInWords =
      String(req.body.amountInWords || '').trim() ||
      numberToIndianWords(totalAmount);

    const updated = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      {
        invoiceNo: Number(req.body.invoiceNo) || 1,
        date: String(req.body.date || '').trim(),
        shopName: String(req.body.shopName || '').trim(),
        shopPhone: String(req.body.shopPhone || '').trim(),
        technicianName: String(req.body.technicianName || '').trim(),
        contactNo: String(req.body.contactNo || '').trim(),
        to: String(req.body.to || '').trim(),
        items,
        totalAmount,
        amountInWords,
        includeAccountDetails: req.body.includeAccountDetails !== false,
        accountDetails: {
          accountHoldersName: String(
            req.body.accountDetails?.accountHoldersName || 'Bijo p Xavier'
          ).trim(),
          accountNo: String(
            req.body.accountDetails?.accountNo || '40690101011784'
          ).trim(),
          ifscCode: String(
            req.body.accountDetails?.ifscCode || 'KLGB0040690'
          ).trim(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }

    return res.json({ invoice: updated });
  } catch (err) {
    console.error('Update invoice error:', err);
    return res.status(400).json({
      message: err.message || 'Failed to update invoice.',
    });
  }
});

// DELETE /api/invoices/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Invoice.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }
    return res.json({ message: 'Invoice deleted.' });
  } catch (err) {
    console.error('Delete invoice error:', err);
    return res.status(500).json({ message: 'Failed to delete invoice.' });
  }
});

module.exports = router;
