const CompanyApplication = require('../models/CompanyApplication');

const ALLOWED_PLATFORMS = [
  'Unstop',
  'LinkedIn',
  'Internshala',
  'Naukri.com',
  'Company Website',
  'Other',
];

// @desc Get all company applications for authenticated user
// @route GET /api/companies
exports.getCompanies = async (req, res, next) => {
  try {
    const companies = await CompanyApplication.find({ userId: req.user._id }).sort({
      applyDate: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create company application
// @route POST /api/companies
exports.createCompany = async (req, res, next) => {
  try {
    const { companyName, websiteUrl, platform, applyDate } = req.body;

    if (!companyName || !companyName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Company name is required',
      });
    }

    if (!applyDate) {
      return res.status(400).json({
        success: false,
        message: 'Apply date is required',
      });
    }

    const trimmedUrl = typeof websiteUrl === 'string' ? websiteUrl.trim() : '';
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Website URL must start with http:// or https://',
      });
    }

    const safePlatform =
      platform && ALLOWED_PLATFORMS.includes(platform) ? platform : 'Company Website';

    const company = await CompanyApplication.create({
      userId: req.user._id,
      companyName: companyName.trim(),
      websiteUrl: trimmedUrl,
      platform: safePlatform,
      applyDate: new Date(applyDate),
    });

    res.status(201).json({
      success: true,
      company,
      message: 'Company application saved successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update company application
// @route PATCH /api/companies/:id
exports.updateCompany = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.companyName !== undefined) {
      if (!String(req.body.companyName).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Company name is required',
        });
      }
      updates.companyName = String(req.body.companyName).trim();
    }

    if (req.body.websiteUrl !== undefined) {
      const trimmedUrl = String(req.body.websiteUrl).trim();
      if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
        return res.status(400).json({
          success: false,
          message: 'Website URL must start with http:// or https://',
        });
      }
      updates.websiteUrl = trimmedUrl;
    }

    if (req.body.platform !== undefined) {
      if (!ALLOWED_PLATFORMS.includes(req.body.platform)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid apply platform selected',
        });
      }
      updates.platform = req.body.platform;
    }

    if (req.body.applyDate !== undefined) {
      if (!req.body.applyDate) {
        return res.status(400).json({
          success: false,
          message: 'Apply date is required',
        });
      }
      updates.applyDate = new Date(req.body.applyDate);
    }

    const company = await CompanyApplication.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company application not found',
      });
    }

    res.status(200).json({
      success: true,
      company,
      message: 'Company application updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete company application
// @route DELETE /api/companies/:id
exports.deleteCompany = async (req, res, next) => {
  try {
    const company = await CompanyApplication.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company application not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company application deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
