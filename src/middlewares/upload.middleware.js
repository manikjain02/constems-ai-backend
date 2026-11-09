const multer = require("multer");
const AppError = require("../utils/AppError");

const MAX_FILE_MB = Number(process.env.MAX_FILE_MB) || 50;

const single = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    /\.csv$/i.test(file.originalname)
      ? cb(null, true)
      : cb(new AppError("Only .csv files are allowed.", 400)),
}).single("file");

const uploadCsvFile = (req, res, next) => {
  single(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      const tooBig = err.code === "LIMIT_FILE_SIZE";
      return next(
        new AppError(
          tooBig
            ? `File is too large. Max ${MAX_FILE_MB} MB.`
            : err.message,
          tooBig ? 413 : 400,
        ),
      );
    }
    if (err) return next(err);
    if (!req.file)
      return next(
        new AppError('Missing file: send a CSV in the "file" field.', 400),
      );
    next();
  });
};

module.exports = { uploadCsvFile };
