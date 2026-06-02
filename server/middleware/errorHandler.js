function errorHandler(err, req, res, next) {
  console.error(err.message || err);
  const status = err.status || 500;
  let message = err.message || "Internal server error";
  if (err.code === "ECONNREFUSED") {
    message = "MySQL is not running. Start MySQL service, then try again.";
  }
  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { errorHandler, asyncHandler };
