const crypto = require("crypto");
const pool = require("../config/database");

exports.createKey = async (req, res, next) => {
    try {
        const { name, expiresInDays } = req.body;

        if (
            !name ||
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                error: "Name must be between 2 and 100 characters"
            });
        }

        let expiresAt = null;

        if (expiresInDays !== undefined && expiresInDays !== null) {
            const days = Number(expiresInDays);

            if (!Number.isInteger(days) || days < 1 || days > 3650) {
                return res.status(400).json({
                    success: false,
                    error: "expiresInDays must be between 1 and 3650"
                });
            }

            expiresAt = new Date(
                Date.now() + days * 86400000
            );
        }

        const apiKey =
            "eug_live_" + crypto.randomBytes(32).toString("hex");

        const keyHash = crypto
            .createHash("sha256")
            .update(apiKey)
            .digest("hex");

        const keyPrefix = apiKey.substring(0, 16);

        const result = await pool.query(
            `INSERT INTO api_keys
             (name, key_hash, key_prefix, expires_at)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, key_prefix, created_at, expires_at`,
            [name.trim(), keyHash, keyPrefix, expiresAt]
        );

        res.status(201).json({
            success: true,
            message: "API Key created. Save it now; it will not be shown again.",
            apiKey,
            details: result.rows[0]
        });
    } catch (error) {
        next(error);
    }
};

exports.listKeys = async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT id, name, key_prefix, created_at,
                    expires_at, revoked_at, last_used_at
             FROM api_keys
             ORDER BY created_at DESC`
        );

        res.json({
            success: true,
            count: result.rows.length,
            keys: result.rows
        });
    } catch (error) {
        next(error);
    }
};

exports.revokeKey = async (req, res, next) => {
    try {
        const result = await pool.query(
            `UPDATE api_keys
             SET revoked_at = NOW()
             WHERE id = $1 AND revoked_at IS NULL
             RETURNING id, name, revoked_at`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: "API Key not found or already revoked"
            });
        }

        res.json({
            success: true,
            message: "API Key revoked successfully",
            key: result.rows[0]
        });
    } catch (error) {
        next(error);
    }
};