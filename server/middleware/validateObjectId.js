const mongoose = require('mongoose');

/**
 * Validates that the :id route parameter is a valid MongoDB ObjectId
 * before hitting the database, returning a clean 400 error if malformed.
 */
const validateObjectId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error(`Invalid application ID: ${id}`);
    error.statusCode = 400;
    return next(error);
  }

  return next();
};

module.exports = validateObjectId;
