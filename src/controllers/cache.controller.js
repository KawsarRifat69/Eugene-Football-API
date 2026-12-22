
const cache = require("../services/cache.service");

exports.stats = (req, res) => {
    res.json({
        success: true,
        message: "Cache statistics",
        cache: cache.getStats(),
        timestamp: new Date().toISOString()
    });
};

exports.clear = (req, res) => {
    const deleted = cache.clear();

    res.json({
        success: true,
        message: "Cache cleared successfully",
        deletedEntries: deleted,
        timestamp: new Date().toISOString()
    });
};
