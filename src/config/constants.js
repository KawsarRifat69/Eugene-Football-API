
module.exports = {
    NAME: "Eugene Football API",
    VERSION: "2.4.0",
    DESCRIPTION: "A modular multi-sport-ready API with PostgreSQL, API Key authentication and advanced caching",
    PORT: process.env.PORT || 3000,
    BASE_URL: "https://eugene-football-api.onrender.com",

    CACHE: {
        ENABLED: true,
        DEFAULT_TTL: 60,
        MAX_ENTRIES: 1000
    },

    DATABASE: {
        TYPE: "postgresql",
        SSL: process.env.DB_SSL === "true"
    },

    API: {
        PREFIX: "/api/v1",
        KEY_PREFIX: "eug_live_"
    }
};
