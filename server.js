
require("dotenv").config();

const app = require("./src/app");
const config = require("./src/config/constants");

const PORT = process.env.PORT || config.PORT;

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log("");
    console.log("================================");
    console.log("       EUGENE FOOTBALL API");
    console.log("================================");
    console.log("Name:        " + config.NAME);
    console.log("Version:     " + config.VERSION);
    console.log("Status:      ONLINE");
    console.log("Port:        " + PORT);
    console.log("Environment: " + (process.env.NODE_ENV || "development"));
    console.log("Database:    CONFIGURED");
    console.log("================================");
    console.log("");
});

// Server error handling
server.on("error", (error) => {
    console.error("SERVER ERROR:", error.message);
    process.exit(1);
});

// Graceful shutdown
async function shutdown(signal) {
    console.log(signal + " received. Shutting down...");

    server.close(async () => {
        try {
            const pool = require("./src/config/database");
            await pool.end();
        } catch (error) {
            console.error("Database shutdown error:", error.message);
        }

        console.log("Server stopped successfully.");
        process.exit(0);
    });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
