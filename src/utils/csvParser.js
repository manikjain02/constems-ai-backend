const { parse } = require("csv-parse/sync");
const AppError = require("./AppError");

const clean = (h) => String(h).replace(/[.$]/g, "_").trim();
const isNum = (v) => v !== "" && !isNaN(Number(v));
const isBool = (v) => /^(true|false)$/i.test(v);
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);

function parseCsv(buffer) {
  let records;
  try {
    records = parse(buffer, {
      columns: (h) => h.map(clean),
      skip_empty_lines: true,
      bom: true,
      trim: true,
      relax_column_count: true,
    });
  } catch (e) {
    throw new AppError(`Could not read the CSV: ${e.message}`, 400);
  }
  if (!records.length) throw new AppError("The CSV has no data rows.", 400);
  const names = Object.keys(records[0]);

  const columns = names.map((name) => {
    const vals = records
      .map((r) => r[name])
      .filter((v) => v !== undefined && v !== "");
    let type = "string";
    if (vals.length) {
      if (vals.every(isBool)) type = "boolean";
      else if (vals.every(isNum)) type = "number";
      else if (vals.every(isDate)) type = "date";
    }
    let options = [];
    if (type === "string") {
      const distinct = [...new Set(vals)];
      if (distinct.length <= 30) options = distinct.sort();
    }
    return { name, type, options };
  });

  const types = Object.fromEntries(columns.map((c) => [c.name, c.type]));
  const rows = records.map((r) => {
    const out = {};
    for (const n of names) {
      const v = r[n];
      if (v === undefined || v === "") out[n] = null;
      else if (types[n] === "number") out[n] = Number(v);
      else if (types[n] === "boolean") out[n] = v.toLowerCase() === "true";
      else out[n] = v;
    }
    return out;
  });
  return { columns, rows };
}

module.exports = { parseCsv };
