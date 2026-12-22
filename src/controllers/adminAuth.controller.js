
const crypto = require("crypto");
const { createToken } = require("../utils/adminToken");

exports.login = (req, res) => {
    const { adminSecret } = req.body;
    const actualSecret = process.env.ADMIN_SECRET;

    if (
        typeof adminSecret !== "string" ||
        !actualSecret
    ) {
        return res.status(401).json({
            success: false,
            error: "Invalid admin credentials"
        });
    }

    const provided = Buffer.from(adminSecret);
    const actual = Buffer.from(actualSecret);

    if (
        provided.length !== actual.length ||
        !crypto.timingSafeEqual(provided, actual)
    ) {
        return res.status(401).json({
            success: false,
            error: "Invalid admin credentials"
        });
    }

    res.json({
        success: true,
        message: "Admin login successful",
        token: createToken(),
        expiresIn: 28800
    });
};
