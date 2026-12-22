
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();

const PORT = process.env.PORT || 3000;
const VERSION = "2.0.0";
const NAME = "Eugene Football API";

app.set("trust proxy", 1);

// Security
app.use(helmet());

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Request Processing
app.use(express.json({ limit: "1mb" }));
app.use(morgan("combined"));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        error: "Too many requests. Please try again later."
    }
});

app.use(limiter);

// API Home
app.get("/", (req, res) => {
    res.json({
        success: true,
        name: NAME,
        version: VERSION,
        status: "online",
        documentation: "/docs",
        health: "/health"
    });
});

// API Documentation
app.get("/docs", (req, res) => {
    res.json({
        name: NAME,
        version: VERSION,
        description: "Eugene API Foundation",
        baseURL: process.env.API_BASE_URL || "https://eugene-football-api.onrender.com",
        endpoints: [
            { method: "GET", path: "/", description: "API information" },
            { method: "GET", path: "/docs", description: "API documentation" },
            { method: "GET", path: "/health", description: "Health check" },
            { method: "GET", path: "/api", description: "API information" },
            { method: "GET", path: "/api/status", description: "Server status" },
            { method: "GET", path: "/api/version", description: "API version" }
        ]
    });
});

// Health Check
app.get("/health", (req, res) => {
    res.json({
        success: true,
        status: "healthy",
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

// API Information
app.get("/api", (req, res) => {
    res.json({
        success: true,
        name: NAME,
        version: VERSION,
        status: "active"
    });
});

// Server Status
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        status: "online",
        server: "running",
        environment: process.env.NODE_ENV || "production",
        timestamp: new Date().toISOString()
    });
});

// Version
app.get("/api/version", (req, res) => {
    res.json({
        success: true,
        name: NAME,
        version: VERSION
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "Endpoint not found",
        path: req.originalUrl,
        status: 404
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error("API Error:", err.message);

    res.status(err.status || 500).json({
        success: false,
        error: err.status && err.status < 500
            ? err.message
            : "Internal Server Error",
        status: err.status || 500
    });
});

// Start Server
app.listen(PORT, "0.0.0.0", () => {
    console.log("--------------------------------");
    console.log(NAME);
    console.log("Version:", VERSION);
    console.log("Status: ONLINE");
    console.log("Port:", PORT);
    console.log("--------------------------------");
});
