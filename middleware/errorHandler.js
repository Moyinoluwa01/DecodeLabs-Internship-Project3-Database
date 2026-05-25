function notFound(req, res, next) {
  res.status(404).json({
    success: false, status: 404,
    error: "Not Found",
    message: "The route '" + req.method + " " + req.originalUrl + "' does not exist."
  });
}

function errorHandler(err, req, res, next) {
  console.error("[SERVER ERROR]", err.message);
  res.status(500).json({
    success: false, status: 500,
    error: "Internal Server Error",
    message: err.message || "Something went wrong."
  });
}

module.exports = { notFound: notFound, errorHandler: errorHandler };
