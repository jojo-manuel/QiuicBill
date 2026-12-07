const mongoose = require('mongoose');

const businessDefaultsSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      default: 'Jojo Electronic, Kooroppada, Kottayam',
      trim: true,
    },
    shopPhone: {
      type: String,
      default: '7510450407',
      trim: true,
    },
    technicianName: {
      type: String,
      default: 'Bijo P Xaviour',
      trim: true,
    },
    contactNo: {
      type: String,
      default: '7994150407',
      trim: true,
    },
    accountHoldersName: {
      type: String,
      default: 'Bijo p Xavier',
      trim: true,
    },
    accountNo: {
      type: String,
      default: '40690101011784',
      trim: true,
    },
    ifscCode: {
      type: String,
      default: 'KLGB0040690',
      trim: true,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      default: 'admin',
    },
    businessDefaults: {
      type: businessDefaultsSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
