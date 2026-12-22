
const express = require("express");

const systemRoutes = require("./system.routes");
const databaseRoutes = require("./database.routes");
const adminAuthRoutes = require("./adminAuth.routes");
const adminRoutes = require("./admin.routes");
const protectedRoutes = require("./protected.routes");
const cacheRoutes = require("./cache.routes");

const router = express.Router();

router.use("/", systemRoutes);

router.use("/api/database", databaseRoutes);
router.use("/api/admin/auth", adminAuthRoutes);
router.use("/api/admin/cache", cacheRoutes);
router.use("/api/admin", adminRoutes);
router.use("/api/v1", protectedRoutes);

module.exports = router;
