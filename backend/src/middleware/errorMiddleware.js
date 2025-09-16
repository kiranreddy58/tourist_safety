import { StatusCodes } from 'http-status-codes';
import logger from '../utils/logger.js';

// Not Found Error Handler
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(StatusCodes.NOT_FOUND);
  next(error);
};

// Error Handler Middleware
export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? StatusCodes.INTERNAL_SERVER_ERROR : res.statusCode;
  
  const errorResponse = {
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  };

  // Log the error
  logger.error(`${statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  
  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    errorResponse.message = 'Validation failed';
    errorResponse.errors = Object.values(err.errors).map(e => e.message);
    return res.status(StatusCodes.BAD_REQUEST).json(errorResponse);
  }

  // Handle duplicate key errors
  if (err.code === 11000) {
    errorResponse.message = 'Duplicate field value entered';
    return res.status(StatusCodes.BAD_REQUEST).json(errorResponse);
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    errorResponse.message = 'Invalid token';
    return res.status(StatusCodes.UNAUTHORIZED).json(errorResponse);
  }

  // Handle JWT expired error
  if (err.name === 'TokenExpiredError') {
    errorResponse.message = 'Token expired';
    return res.status(StatusCodes.UNAUTHORIZED).json(errorResponse);
  }

  // Return the error response
  res.status(statusCode).json(errorResponse);
};
