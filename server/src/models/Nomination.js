const mongoose = require('mongoose');

const nominationSchema = new mongoose.Schema(
  {
    nominationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    nominationType: {
      type: String,
      enum: ['Self', 'Someone Else'],
      required: [true, 'Nomination type is required'],
    },
    nomineeName: {
      type: String,
      required: [true, 'Nominee full name is required'],
      trim: true,
      maxlength: [120, 'Nominee name cannot exceed 120 characters'],
    },
    nomineeEmail: {
      type: String,
      required: [true, 'Nominee email address is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid nominee email'],
    },
    nomineeMobile: {
      type: String,
      required: [true, 'Nominee mobile number is required'],
      trim: true,
    },
    awardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Award',
      required: [true, 'Award category is required'],
      index: true,
    },
    age: {
      type: Number,
      required: [true, 'Nominee age is required'],
      min: [1, 'Age must be at least 1'],
      max: [120, 'Age cannot exceed 120'],
    },
    socialMediaUrl: {
      type: String,
      trim: true,
      default: '',
    },
    biography: {
      type: String,
      required: [true, 'Short introduction / biography is required'],
      trim: true,
      minlength: [20, 'Biography must be at least 20 characters'],
      maxlength: [2000, 'Biography cannot exceed 2000 characters'],
    },
    guardianName: {
      type: String,
      trim: true,
      default: '',
    },
    guardianContact: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Admin remarks cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: { createdAt: 'submittedAt', updatedAt: 'updatedAt' },
  }
);

nominationSchema.index({ userId: 1, awardId: 1, nomineeEmail: 1 });
nominationSchema.index({ userId: 1, awardId: 1, nomineeName: 1 });

module.exports = mongoose.model('Nomination', nominationSchema);
