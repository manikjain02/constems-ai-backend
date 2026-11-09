const mongoose = require("mongoose");
const AppError = require("../utils/AppError");

const MAX_FILTERS = 20;

// Validates and normalises ?datasetId, filters, sort, dir, page, limit into req.csvQuery.
function validateCsvQuery(req, res, next) {
  const { datasetId, filters, sort, dir, page, limit } = req.query;

  if (datasetId && !mongoose.isValidObjectId(datasetId))
    return next(new AppError("Invalid datasetId."));

  let parsed = [];
  if (filters) {
    try {
      parsed = JSON.parse(filters);
    } catch {
      return next(new AppError("Invalid filters JSON."));
    }
    const valid =
      Array.isArray(parsed) &&
      parsed.length <= MAX_FILTERS &&
      parsed.every(
        (f) => f && typeof f.column === "string" && typeof f.op === "string",
      );
    if (!valid)
      return next(
        new AppError(
          `Filters must be an array (max ${MAX_FILTERS}) of {column, op, value} objects.`,
        ),
      );
  }

  req.csvQuery = {
    datasetId: datasetId || null,
    filters: parsed,
    sort: typeof sort === "string" ? sort : null,
    dir: dir === "desc" ? "desc" : "asc",
    page: Math.max(1, parseInt(page) || 1),
    limit: Math.min(200, Math.max(1, parseInt(limit) || 50)),
  };
  next();
}

module.exports = { validateCsvQuery };
