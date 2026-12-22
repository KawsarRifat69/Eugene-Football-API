
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const { rateLimit } = require("express-rate-limit");

const routes = require("./routes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.set("trust proxy", 1);

app.use(helmet());

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "x-api-key",
        "x-admin-secret"
    ]
}));

app.use(express.json({ limit: "1mb" }));

app.use(morgan("combined"));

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

// Serve dashboard files
app.use(express.static(
    path.join(__dirname, "../public"),
    { index: false }
));

// API routes
app.use("/", routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
