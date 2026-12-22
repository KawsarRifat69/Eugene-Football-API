const express = require("express");
const controller = require("../controllers/apiKey.controller");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

router.use(adminAuth);

router.post("/keys", controller.createKey);
router.get("/keys", controller.listKeys);
router.patch("/keys/:id/revoke", controller.revokeKey);

module.exports = router;