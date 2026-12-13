const mongoose = require('mongoose');
const { Application, APPLICATION_STATUSES } = require('../models/Application');

const ALLOWED_FIELDS = [
  'companyName',
  'jobRole',
  'jobType',
  'applicationDate',
  'status',
  'location',
  'description',
  'applicationLink',
  'notes',
];

const ALLOWED_SORTS = ['newest', 'oldest'];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const ensureDatabaseConnected = () => {
  if (mongoose.connection.readyState !== 1) {
    throw createHttpError('Database connection is unavailable. Please try again later.', 503);
  }
};

const pickAllowedFields = (body) => {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
};

const validateApplicationDateField = (payload) => {
  if (!Object.prototype.hasOwnProperty.call(payload, 'applicationDate')) {
    return;
  }

  const rawDate = payload.applicationDate;
  if (rawDate === null || rawDate === '' || typeof rawDate === 'boolean') {
    throw createHttpError('Please provide a valid application date', 400);
  }

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    throw createHttpError('Please provide a valid application date', 400);
  }
};

/**
 * @desc    Retrieve all job applications (with optional search, status filter, and date sort)
 * @route   GET /api/applications
 */
const getApplications = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    const { search, status, sort } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim()) {
      const safePattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ companyName: safePattern }, { jobRole: safePattern }];
    }

    if (status && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status)) {
        throw createHttpError(`Invalid status filter: ${status}`, 400);
      }
      filter.status = status;
    }

    if (sort !== undefined && sort !== '' && !ALLOWED_SORTS.includes(sort)) {
      throw createHttpError(`Invalid sort value: ${sort}. Allowed values: newest, oldest`, 400);
    }

    const sortOrder = sort === 'oldest'
      ? { applicationDate: 1, createdAt: 1 }
      : { applicationDate: -1, createdAt: -1 };

    const applications = await Application.find(filter).sort(sortOrder);

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve a single job application by ID
 * @route   GET /api/applications/:id
 */
const getApplicationById = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    const application = await Application.findById(req.params.id);
    if (!application) {
      throw createHttpError('Application not found', 404);
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new job application
 * @route   POST /api/applications
 */
const createApplication = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    if (!isPlainObject(req.body) || Object.keys(req.body).length === 0) {
      throw createHttpError('Request body must be a non-empty JSON object', 400);
    }

    const payload = pickAllowedFields(req.body);
    validateApplicationDateField(payload);

    const application = await Application.create(payload);

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing job application by ID
 * @route   PUT /api/applications/:id
 */
const updateApplication = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    if (!isPlainObject(req.body) || Object.keys(req.body).length === 0) {
      throw createHttpError('Request body must be a non-empty JSON object', 400);
    }

    const updates = pickAllowedFields(req.body);
    if (Object.keys(updates).length === 0) {
      throw createHttpError('No valid fields provided for update', 400);
    }

    validateApplicationDateField(updates);

    const application = await Application.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!application) {
      throw createHttpError('Application not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a job application by ID
 * @route   DELETE /api/applications/:id
 */
const deleteApplication = async (req, res, next) => {
  try {
    ensureDatabaseConnected();

    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      throw createHttpError('Application not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
      data: { id: application._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};
