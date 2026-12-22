
const express = require("express");

const apiKeyAuth = require("../middleware/apiKeyAuth");
const cacheMiddleware = require("../middleware/cache.middleware");

const router = express.Router();

router.use(apiKeyAuth);

router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "API Key authentication successful",
        developer: req.apiKey.name,
        keyId: req.apiKey.id
    });
});

// Cache testing endpoint
router.get(
    "/cache-test",
    cacheMiddleware(60, "system-test"),
    (req, res) => {
        res.json({
            success: true,
            message: "Cache system is working",
            generatedAt: new Date().toISOString()
        });
    }
);

module.exports = router;
