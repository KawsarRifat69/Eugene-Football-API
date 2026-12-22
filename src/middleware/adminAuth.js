
const crypto = require("crypto");
const { verifyToken } = require("../utils/adminToken");

module.exports = (req, res, next) => {
    const providedSecret = req.headers["x-admin-secret"];
    const actualSecret = process.env.ADMIN_SECRET;

    // Existing Postman admin authentication
    if (providedSecret && actualSecret) {
        const provided = Buffer.from(String(providedSecret));
        const actual = Buffer.from(String(actualSecret));

        if (
            provided.length === actual.length &&
            crypto.timingSafeEqual(provided, actual)
        ) {
            return next();
        }

        return res.status(403).json({
            success: false,
            error: "Invalid admin secret"
        });
    }

    // Dashboard Bearer token authentication
    const authorization = req.headers.authorization || "";
    const token = authorization.startsWith("Bearer ")
        ? authorization.slice(7)
        : "";

    if (!token || !verifyToken(token)) {
        return res.status(401).json({
            success: false,
            error: "Admin authentication required"
        });
    }

    next();
};
