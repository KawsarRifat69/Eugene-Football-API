module.exports = (err, req, res, next) => {
    console.error("API Error:", err.message);

    const status = err.status || 500;

    res.status(status).json({
        success: false,
        error: status < 500
            ? err.message
            : "Internal Server Error",
        status
    });
};