export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
} 
export const NotFoundError = () => new HttpError(404, "Task not found");