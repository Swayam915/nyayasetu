function validate(validatorFn) {
  return (req, res, next) => {
    try {
      const error = validatorFn(req);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error,
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = validate;

