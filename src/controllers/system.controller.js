const config = require("../config/constants");

exports.home = (req, res) => {
    res.json({
        success: true,
        name: config.NAME,
        version: config.VERSION,
        status: "online",
        documentation: "/docs",
        health: "/health"
    });
};

exports.docs = (req, res) => {
    res.json({
        success: true,
        name: config.NAME,
        version: config.VERSION,
        description: config.DESCRIPTION,
        baseURL: config.BASE_URL,
        endpoints: [
            "GET /",
            "GET /docs",
            "GET /health",
            "GET /api",
            "GET /api/status",
            "GET /api/version"
        ]
    });
};

exports.health = (req, res) => {
    res.json({
        success: true,
        status: "healthy",
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString()
    });
};

exports.apiInfo = (req, res) => {
    res.json({
        success: true,
        name: config.NAME,
        version: config.VERSION,
        status: "active"
    });
};

exports.status = (req, res) => {
    res.json({
        success: true,
        status: "online",
        server: "running",
        environment: process.env.NODE_ENV || "production",
        timestamp: new Date().toISOString()
    });
};

exports.version = (req, res) => {
    res.json({
        success: true,
        name: config.NAME,
        version: config.VERSION
    });
};