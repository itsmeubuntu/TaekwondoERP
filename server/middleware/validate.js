const { validationResult } = require("express-validator");

// Runs after any express-validator body()/param() chains on a route.
// If any of them failed, respond with 400 and stop — otherwise continue.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

module.exports = { validate };