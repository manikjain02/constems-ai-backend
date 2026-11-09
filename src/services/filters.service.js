const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function coerce(type, v) {
  if (type === "number") return Number(v);
  if (type === "boolean") return String(v).toLowerCase() === "true";
  return String(v);
}

function buildQuery(datasetId, filters, columns) {
  const types = Object.fromEntries(columns.map((c) => [c.name, c.type]));
  const and = [{ datasetId }];

  for (const f of filters) {
    const type = types[f.column];
    if (!type) continue;
    const field = `data.${f.column}`;
    const v = f.value,
      v2 = f.value2;
    const num = type === "number";
    if (
      num &&
      ["eq", "neq", "gt", "gte", "lt", "lte", "between"].includes(f.op) &&
      isNaN(Number(v))
    )
      continue;

    switch (f.op) {
      case "contains":
        and.push({ [field]: { $regex: esc(v), $options: "i" } });
        break;
      case "starts_with":
        and.push({ [field]: { $regex: "^" + esc(v), $options: "i" } });
        break;
      case "equals":
      case "eq":
        and.push({ [field]: coerce(type, v) });
        break;
      case "not_equals":
      case "neq":
        and.push({ [field]: { $ne: coerce(type, v) } });
        break;
      case "gt":
        and.push({ [field]: { $gt: coerce(type, v) } });
        break;
      case "gte":
        and.push({ [field]: { $gte: coerce(type, v) } });
        break;
      case "lt":
        and.push({ [field]: { $lt: coerce(type, v) } });
        break;
      case "lte":
        and.push({ [field]: { $lte: coerce(type, v) } });
        break;
      case "between":
        and.push({
          [field]: { $gte: coerce(type, v), $lte: coerce(type, v2) },
        });
        break;
      case "is_true":
        and.push({ [field]: true });
        break;
      case "is_false":
        and.push({ [field]: false });
        break;
      case "is_empty":
        and.push({ [field]: null });
        break;
      case "not_empty":
        and.push({ [field]: { $ne: null } });
        break;
    }
  }
  return { $and: and };
}

module.exports = { buildQuery };
