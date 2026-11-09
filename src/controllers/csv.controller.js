const { asyncHandler } = require("../utils/asyncHandler");
const { saveCsv, queryCsv } = require("../services/csv.service");

const uploadCsv = asyncHandler(async (req, res) => {
  console.log("CSV FILE:", {
    originalname: req.file?.originalname,
    mimetype: req.file?.mimetype,
    size: req.file?.size,
    hasBuffer: !!req.file?.buffer,
  });

  const result = await saveCsv(req.file);

  res.status(201).json(result);
});

const getCsvData = asyncHandler(async (req, res) => {
  res.json(await queryCsv(req.csvQuery));
});

module.exports = { uploadCsv, getCsvData };
