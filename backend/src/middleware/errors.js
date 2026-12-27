export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Turns a Mongoose validation error into { field: message }.
export function validationDetails(error) {
  return Object.fromEntries(
    Object.values(error?.errors ?? {}).map(({ path, message }) => [path, message]),
  );
}

export function notFound(req, _res, next) {
  next(new HttpError(404, `No route for ${req.method} ${req.originalUrl}`));
}

// Every failed request ends here. Express recognises it by its four parameters.
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: 'Validation failed', details: validationDetails(error) });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  // The task was deleted by someone else between loading and saving it.
  if (error.name === 'DocumentNotFoundError') {
    return res.status(404).json({ error: 'Task not found' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: error.message, details: error.details });
  }

  // The details stay in the server log. The client only learns that something failed.
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
}
