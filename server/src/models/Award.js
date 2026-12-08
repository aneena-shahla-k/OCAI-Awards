const mongoose = require('mongoose');

const awardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Award title is required'],
      trim: true,
      unique: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Award description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Award category is required'],
      trim: true,
      index: true,
    },
    minimumAge: {
      type: Number,
      required: [true, 'Minimum age is required'],
      min: [0, 'Minimum age cannot be negative'],
      max: [120, 'Minimum age cannot exceed 120'],
    },
    maximumAge: {
      type: Number,
      required: [true, 'Maximum age is required'],
      min: [0, 'Maximum age cannot be negative'],
      max: [120, 'Maximum age cannot exceed 120'],
      validate: {
        validator: function (val) {
          return val >= this.minimumAge;
        },
        message: 'Maximum age must be greater than or equal to minimum age',
      },
    },
    eligibilityCriteria: {
      type: String,
      required: [true, 'Eligibility criteria is required'],
      trim: true,
      maxlength: [1000, 'Eligibility criteria cannot exceed 1000 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

awardSchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Award', awardSchema);
