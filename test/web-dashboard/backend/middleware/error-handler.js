/**
 * Error Handler Middleware
 * Centralized error handling for all API endpoints
 */

class AppError extends Error {
    constructor(message, statusCode, errorCode = null, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.details = details;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

// Error types
const ErrorTypes = {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    NOT_FOUND: 'NOT_FOUND',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    EXTERNAL_API_ERROR: 'EXTERNAL_API_ERROR',
    TIMEOUT_ERROR: 'TIMEOUT_ERROR',
    NETWORK_ERROR: 'NETWORK_ERROR',
    TEST_EXECUTION_ERROR: 'TEST_EXECUTION_ERROR',
    ANALYSIS_ERROR: 'ANALYSIS_ERROR'
};

// Error logger
const logError = (err, req) => {
    const timestamp = new Date().toISOString();
    const logEntry = {
        timestamp,
        method: req.method,
        url: req.url,
        ip: req.ip,
        userAgent: req.get('user-agent'),
        error: {
            message: err.message,
            code: err.errorCode || err.code,
            statusCode: err.statusCode,
            stack: err.stack
        }
    };

    console.error('❌ Error:', JSON.stringify(logEntry, null, 2));
};

// Main error handler middleware
const errorHandler = (err, req, res, next) => {
    // Log the error
    logError(err, req);

    // Default error
    let statusCode = err.statusCode || 500;
    let errorCode = err.errorCode || ErrorTypes.INTERNAL_ERROR;
    let message = err.message || 'حدث خطأ غير متوقع';
    let details = err.details || null;

    // Handle specific error types
    if (err.name === 'ValidationError') {
        statusCode = 400;
        errorCode = ErrorTypes.VALIDATION_ERROR;
        message = 'خطأ في التحقق من البيانات';
        details = err.errors;
    } else if (err.name === 'CastError') {
        statusCode = 400;
        errorCode = ErrorTypes.VALIDATION_ERROR;
        message = 'معرف غير صالح';
    } else if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
        statusCode = 503;
        errorCode = ErrorTypes.NETWORK_ERROR;
        message = 'فشل الاتصال بالخادم المستهدف';
        details = { hostname: err.hostname };
    } else if (err.code === 'ETIMEDOUT') {
        statusCode = 504;
        errorCode = ErrorTypes.TIMEOUT_ERROR;
        message = 'انتهت مهلة الاتصال';
    } else if (err.code === 'ERR_INVALID_URL') {
        statusCode = 400;
        errorCode = ErrorTypes.VALIDATION_ERROR;
        message = 'عنوان URL غير صالح';
        details = { input: err.input };
    }

    // Send error response
    res.status(statusCode).json({
        success: false,
        error: {
            message,
            code: errorCode,
            statusCode,
            details,
            timestamp: new Date().toISOString()
        }
    });
};

// Async error wrapper
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

// 404 handler
const notFoundHandler = (req, res, next) => {
    const error = new AppError(
        `المسار ${req.originalUrl} غير موجود`,
        404,
        ErrorTypes.NOT_FOUND
    );
    next(error);
};

module.exports = {
    AppError,
    ErrorTypes,
    errorHandler,
    asyncHandler,
    notFoundHandler,
    logError
};

