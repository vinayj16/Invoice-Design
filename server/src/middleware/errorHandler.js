export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err)

    // Prisma errors
    if (err.code === 'P2002') {
        return res.status(409).json({
            error: 'Duplicate entry',
            message: 'A record with this value already exists',
            field: err.meta?.target?.[0]
        })
    }

    if (err.code === 'P2025') {
        return res.status(404).json({
            error: 'Not found',
            message: 'The requested record was not found'
        })
    }

    if (err.code === 'P2003') {
        return res.status(400).json({
            error: 'Invalid reference',
            message: 'Referenced record does not exist'
        })
    }

    // Validation errors (from Joi)
    if (err.isJoi) {
        return res.status(400).json({
            error: 'Validation error',
            message: err.details[0].message,
            details: err.details
        })
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            error: 'Invalid token',
            message: 'The provided authentication token is invalid'
        })
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            error: 'Token expired',
            message: 'Your session has expired. Please login again.'
        })
    }

    // Multer errors (file upload)
    if (err.name === 'MulterError') {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                error: 'File too large',
                message: 'The uploaded file exceeds the maximum size limit'
            })
        }
        return res.status(400).json({
            error: 'Upload error',
            message: err.message
        })
    }

    // Default error
    const statusCode = err.statusCode || 500
    const message = err.message || 'Internal server error'

    res.status(statusCode).json({
        error: process.env.NODE_ENV === 'production' ? 'Server error' : err.name,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    })
}
