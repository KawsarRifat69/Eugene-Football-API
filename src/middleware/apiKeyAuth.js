const crypto = require("crypto");
const pool = require("../config/database");

module.exports = async (req, res, next) => {
    try {
        const apiKey = req.headers["x-api-key"];

        if (!apiKey || typeof apiKey !== "string") {
            return res.status(401).json({
                success: false,
                error: "API Key required"
            });
        }

        const keyHash = crypto
            .createHash("sha256")
            .update(apiKey)
            .digest("hex");

        const result = await pool.query(
            `SELECT id, name
             FROM api_keys
             WHERE key_hash = $1
             AND revoked_at IS NULL
             AND (expires_at IS NULL OR expires_at > NOW())
             LIMIT 1`,
            [keyHash]
        );

        if (result.rows.length === 0) {
            return res.status(403).json({
                success: false,
                error: "Invalid, expired or revoked API Key"
            });
        }

        req.apiKey = result.rows[0];

        await pool.query(
            "UPDATE api_keys SET last_used_at = NOW() WHERE id = $1",
            [req.apiKey.id]
        );

        next();
    } catch (error) {
        next(error);
    }
};