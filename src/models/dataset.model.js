const mongoose = require("mongoose");

const columnSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    options: { type: [String], default: [] },
  },
  { _id: false },
);

const datasetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    rowCount: { type: Number, required: true },
    columns: {
      type: [columnSchema],
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Dataset", datasetSchema);
