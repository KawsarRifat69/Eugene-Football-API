
const crypto = require("crypto");

function sign(payload) {
    return crypto
        .createHmac("sha256", process.env.ADMIN_SECRET)
        .update(payload)
        .digest("base64url");
}

function createToken() {
    const payload = Buffer.from(JSON.stringify({
        role: "admin",
        exp: Math.floor(Date.now() / 1000) + (8 * 60 * 60)
    })).toString("base64url");

    return payload + "." + sign(payload);
}

function verifyToken(token) {
    try {
        const parts = token.split(".");

        if (parts.length !== 2) return false;

        const [payload, signature] = parts;
        const expected = sign(payload);

        const actualBuffer = Buffer.from(signature);
        const expectedBuffer = Buffer.from(expected);

        if (
            actualBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(actualBuffer, expectedBuffer)
        ) {
            return false;
        }

        const data = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8")
        );

        return data.role === "admin" &&
            Number.isInteger(data.exp) &&
            data.exp > Math.floor(Date.now() / 1000);
    } catch {
        return false;
    }
}

module.exports = {
    createToken,
    verifyToken
};
