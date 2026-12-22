
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Home
app.get("/", (req, res) => {
    res.json({
        name: "Eugene Football API",
        status: "online",
        version: "1.1.0",
        message: "Welcome to Eugene API"
    });
});

// API Information
app.get("/api", (req, res) => {
    res.json({
        name: "Eugene Football API",
        description: "A personal API project",
        version: "1.1.0",
        status: "active",
        endpoints: [
            "/",
            "/api",
            "/health",
            "/api/status",
            "/api/version"
        ]
    });
});

// Health Check
app.get("/health", (req, res) => {
    res.json({
        status: "healthy",
        uptime: process.uptime()
    });
});

// Server Status
app.get("/api/status", (req, res) => {
    res.json({
        status: "online",
        server: "running",
        timestamp: new Date().toISOString()
    });
});

// API Version
app.get("/api/version", (req, res) => {
    res.json({
        version: "1.1.0",
        name: "Eugene Football API"
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: "Endpoint not found",
        status: 404
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        error: "Internal Server Error",
        status: 500
    });
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
    console.log("Eugene Football API v1.1.0");
    console.log(`Server running on port ${PORT}`);
});
