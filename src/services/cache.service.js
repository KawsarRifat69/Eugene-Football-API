
const config = require("../config/constants");

const cache = new Map();

let hits = 0;
let misses = 0;
let evictions = 0;

function get(key) {
    const item = cache.get(key);

    if (!item) {
        misses++;
        return null;
    }

    if (Date.now() >= item.expiresAt) {
        cache.delete(key);
        misses++;
        return null;
    }

    hits++;

    // Move recently used entry to the end
    cache.delete(key);
    cache.set(key, item);

    return item;
}

function set(key, value, ttlSeconds = config.CACHE.DEFAULT_TTL) {
    if (!config.CACHE.ENABLED) return;

    if (cache.has(key)) {
        cache.delete(key);
    }

    // Remove expired entries
    const now = Date.now();

    for (const [existingKey, item] of cache.entries()) {
        if (now >= item.expiresAt) {
            cache.delete(existingKey);
        }
    }

    const maxEntries = config.CACHE.MAX_ENTRIES;

    if (cache.size >= maxEntries) {
        const oldestKey = cache.keys().next().value;

        if (oldestKey !== undefined) {
            cache.delete(oldestKey);
            evictions++;
        }
    }

    cache.set(key, {
        value,
        expiresAt: now + ttlSeconds * 1000,
        createdAt: now
    });
}

function clear() {
    const deleted = cache.size;
    cache.clear();
    return deleted;
}

function getStats() {
    let activeEntries = 0;
    let expiredEntries = 0;

    for (const item of cache.values()) {
        if (Date.now() >= item.expiresAt) {
            expiredEntries++;
        } else {
            activeEntries++;
        }
    }

    return {
        type: "memory",
        enabled: config.CACHE.ENABLED,
        totalEntries: cache.size,
        activeEntries,
        expiredEntries,
        maximumEntries: config.CACHE.MAX_ENTRIES,
        hits,
        misses,
        evictions,
        hitRate: hits + misses === 0
            ? 0
            : Number((hits / (hits + misses) * 100).toFixed(2))
    };
}

module.exports = {
    get,
    set,
    clear,
    getStats
};
