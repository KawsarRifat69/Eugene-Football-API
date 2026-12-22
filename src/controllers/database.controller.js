
const pool = require("../config/database");

exports.testConnection = async (req, res, next) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS database_time, current_database() AS database_name"
        );

        res.json({
            success: true,
            message: "Database connected successfully",
            database: result.rows[0].database_name,
            timestamp: result.rows[0].database_time
        });
    } catch (error) {
        next(error);
    }
};
