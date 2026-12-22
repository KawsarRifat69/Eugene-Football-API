
const express = require("express");

const controller = require("../controllers/cache.controller");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

router.use(adminAuth);

router.get("/stats", controller.stats);
router.delete("/clear", controller.clear);

module.exports = router;
