const { Router } = require("express");
const { uploadCsv, getCsvData } = require("../controllers/csv.controller");
const { uploadCsvFile } = require("../middlewares/upload.middleware");
const {
  validateCsvQuery,
} = require("../middlewares/validateCsvQuery.middleware");

const router = Router();

router.post("/upload-csv", uploadCsvFile, uploadCsv);
router.get("/csv-data", validateCsvQuery, getCsvData);

module.exports = router;
