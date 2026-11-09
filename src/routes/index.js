const express = require("express");
const csvRoutes = require("./csv.routes");

const router = express.Router();

router.get("/health", (_req, res) => res.json({ status: "ok" }));
router.use(csvRoutes);

module.exports = router;
