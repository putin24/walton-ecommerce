export function notFound(req, res, next) {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
}

export function errorHandler(err, req, res, next) {
    const statusCode = err.statusCode || 500;
    const payload = {
        success: false,
        message: statusCode === 500 && process.env.NODE_ENV === 'production'
            ? 'An unexpected server error occurred'
            : err.message,
    };

    if (err.details) payload.details = err.details;
    if (process.env.NODE_ENV !== 'production') payload.stack = err.stack;

    res.status(statusCode).json(payload);
}
