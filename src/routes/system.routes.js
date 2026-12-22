const express = require("express");
const controller = require("../controllers/system.controller");

const router = express.Router();

router.get("/", controller.home);
router.get("/docs", controller.docs);
router.get("/health", controller.health);
router.get("/api", controller.apiInfo);
router.get("/api/status", controller.status);
router.get("/api/version", controller.version);

module.exports = router;