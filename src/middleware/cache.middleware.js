
const cache = require("../services/cache.service");
const config = require("../config/constants");

module.exports = (ttlSeconds = config.CACHE.DEFAULT_TTL, namespace = "default") => {
    return (req, res, next) => {
        if (!config.CACHE.ENABLED || req.method !== "GET") {
            return next();
        }

        const developerId = req.apiKey?.id || "public";

        const cacheKey = [
            "v1",
            namespace,
            developerId,
            req.originalUrl
        ].join(":");

        const cached = cache.get(cacheKey);

        if (cached) {
            res.set("X-Cache", "HIT");

            return res
                .status(cached.value.status)
                .json(cached.value.body);
        }

        res.set("X-Cache", "MISS");

        const originalJson = res.json.bind(res);

        res.json = (body) => {
            if (
                res.statusCode >= 200 &&
                res.statusCode < 300 &&
                body !== undefined
            ) {
                cache.set(cacheKey, {
                    status: res.statusCode,
                    body
                }, ttlSeconds);
            }

            return originalJson(body);
        };

        next();
    };
};
