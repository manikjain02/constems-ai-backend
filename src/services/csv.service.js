const Dataset = require("../models/dataset.model");
const Row = require("../models/row.model");
const { parseCsv } = require("../utils/csvParser");
const { buildQuery } = require("../utils/buildQuery");
const AppError = require("../utils/AppError");

const CHUNK = 1000;

async function saveCsv(file) {
  let ds;

  try {
    console.log("Step 1: Starting CSV parsing");

    const { columns, rows } = parseCsv(file.buffer);

    console.log("Step 2: CSV parsed successfully", {
      columns: columns.length,
      rows: rows.length,
    });

    if (!columns.length) {
      throw new AppError("CSV file does not contain valid columns.", 400);
    }

    console.log("Step 3: Creating dataset");

    ds = await Dataset.create({
      name: file.originalname,
      rowCount: rows.length,
      columns,
    });

    console.log("Step 4: Dataset created:", ds._id);

    for (let i = 0; i < rows.length; i += CHUNK) {
      console.log(`Inserting rows ${i} to ${i + CHUNK}`);

      await Row.insertMany(
        rows.slice(i, i + CHUNK).map((data) => ({
          datasetId: ds._id,
          data,
        })),
        { ordered: false },
      );
    }

    console.log("Step 5: CSV uploaded successfully");

    return {
      datasetId: ds._id,
      name: ds.name,
      rowCount: ds.rowCount,
      columns: ds.columns,
    };
  } catch (error) {
    console.error("CSV SERVICE ERROR:", error);

    if (ds) {
      await Row.deleteMany({ datasetId: ds._id });
      await Dataset.findByIdAndDelete(ds._id);
    }

    throw error;
  }
}

async function queryCsv({ datasetId, filters, sort, dir, page, limit }) {
  const ds = datasetId
    ? await Dataset.findById(datasetId)
    : await Dataset.findOne().sort({ createdAt: -1 });
  if (!ds)
    throw new AppError(
      datasetId
        ? "Dataset not found."
        : "No CSV uploaded yet. Upload one first.",
      404,
    );

  const query = buildQuery(ds._id, filters, ds.columns);
  const order = {};
  if (sort && ds.columns.some((c) => c.name === sort))
    order[`data.${sort}`] = dir === "desc" ? -1 : 1;
  order._id = 1;

  const [rows, total] = await Promise.all([
    Row.find(query)
      .sort(order)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Row.countDocuments(query),
  ]);

  return {
    dataset: {
      id: ds._id,
      name: ds.name,
      rowCount: ds.rowCount,
      columns: ds.columns,
    },
    rows: rows.map((r) => ({ _id: r._id, ...r.data })),
    total,
    page,
    limit,
  };
}

module.exports = { saveCsv, queryCsv };
