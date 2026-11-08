// utils/AppError.js
// Lightweight error type used by the service layer to signal an HTTP status
// back to the controller. Controllers translate it into a response.
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export default AppError;
