export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  // Invalid JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON payload. Please check your request body.',
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const fields = {};
    for (const [key, detail] of Object.entries(err.errors)) {
      fields[key] = detail.message;
    }
    const firstMessage = Object.values(fields)[0] || 'Validation failed.';
    return res.status(400).json({
      error: firstMessage,
      fields,
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({
      error: 'Invalid report ID format.',
    });
  }

  console.error('Server error:', err);
  return res.status(err.status || 500).json({
    error:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected server error occurred. Please try again.'
        : err.message || 'Internal server error.',
  });
}
