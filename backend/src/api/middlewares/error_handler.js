const errorHandler = (err, req, res, next) => {
  console.error(err.stack); // Log the error stack for debugging

  // Use the error's status code or default to 500 (Internal Server Error)
  const statusCode = err.statusCode || 500;
  
  // Use the error's message or a default message
  const message = err.message || 'An unexpected error occurred on the server.';

  res.status(statusCode).json({
    success: false,
    message: message,
  });
};

export default errorHandler;