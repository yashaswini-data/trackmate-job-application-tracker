const mongoose = require('mongoose');

const JOB_TYPES = ['Internship', 'Full-time'];
const APPLICATION_STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be either Internship or Full-time',
      },
      default: 'Internship',
      required: [true, 'Job type is required'],
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be Applied, Assessment, Interview, Offer, or Rejected',
      },
      default: 'Applied',
      required: [true, 'Application status is required'],
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Job description cannot exceed 3000 characters'],
    },
    applicationLink: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidHttpUrl,
        message: 'Application link must be a valid http:// or https:// URL',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ applicationDate: -1, createdAt: -1 });
applicationSchema.index({ status: 1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = {
  Application,
  JOB_TYPES,
  APPLICATION_STATUSES,
};
