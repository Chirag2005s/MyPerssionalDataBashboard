const mongoose = require('mongoose');

const companyApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    websiteUrl: {
      type: String,
      default: '',
      trim: true,
    },
    platform: {
      type: String,
      enum: ['Unstop', 'LinkedIn', 'Internshala', 'Naukri.com', 'Company Website', 'Other'],
      default: 'Company Website',
      trim: true,
    },
    applyDate: {
      type: Date,
      required: [true, 'Apply date is required'],
    },
  },
  { timestamps: true }
);

companyApplicationSchema.index({ userId: 1, applyDate: -1 });

module.exports = mongoose.model('CompanyApplication', companyApplicationSchema);
