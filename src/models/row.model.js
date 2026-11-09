const mongoose = require("mongoose");

const rowSchema = new mongoose.Schema(
  {
    datasetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dataset",
      index: true,
      required: true,
    },
    data: mongoose.Schema.Types.Mixed,
  },
  { minimize: false },
);

module.exports = mongoose.model("Row", rowSchema);
