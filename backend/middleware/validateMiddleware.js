const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formatted = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(
      new ApiError(
        400,
        formatted.map((e) => e.message).join(', '),
        formatted
      )
    );
  }
  next();
};

module.exports = validateRequest;

