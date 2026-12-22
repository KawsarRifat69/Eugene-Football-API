const express = require("express");
const controller = require("../controllers/database.controller");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

router.use(adminAuth);

router.get("/test", controller.testConnection);

module.exports = router;