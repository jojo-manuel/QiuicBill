const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema(
  {
    itemNo: {
      type: String,
      default: '1',
      trim: true,
    },
    serviceType: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    rate: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const accountDetailsSchema = new mongoose.Schema(
  {
    accountHoldersName: { type: String, default: 'Bijo p Xavier', trim: true },
    accountNo: { type: String, default: '40690101011784', trim: true },
    ifscCode: { type: String, default: 'KLGB0040690', trim: true },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    invoiceNo: {
      type: Number,
      required: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    shopName: {
      type: String,
      required: true,
      trim: true,
    },
    shopPhone: {
      type: String,
      required: true,
      trim: true,
    },
    technicianName: {
      type: String,
      required: true,
      trim: true,
    },
    contactNo: {
      type: String,
      required: true,
      trim: true,
    },
    to: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [invoiceItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one service item is required.',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    amountInWords: {
      type: String,
      required: true,
      trim: true,
    },
    includeAccountDetails: {
      type: Boolean,
      default: true,
    },
    accountDetails: {
      type: accountDetailsSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);
