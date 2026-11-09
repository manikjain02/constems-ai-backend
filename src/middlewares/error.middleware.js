function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid id.";
  }
  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body.";
  }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === "production")
      message = "Something went wrong on the server.";
  }
  res.status(status).json({ error: message });
}

module.exports = { errorHandler };
