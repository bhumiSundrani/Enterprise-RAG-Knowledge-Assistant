import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError";
import { logger } from "../utils/logger";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // If response has already started, let Express handle it.
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let message = "Internal Server Error";

  // -------------------------
  // Custom application errors
  // -------------------------
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // -------------------------
  // Zod validation errors
  // -------------------------
  else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
  }

  // -------------------------
  // MongoDB duplicate key
  // -------------------------
  else if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    statusCode = 409;
    message = "Resource already exists";
  }

  // -------------------------
  // Unknown errors
  // -------------------------
  else if (err instanceof Error) {
    logger.error(
      {
        err,
        method: req.method,
        path: req.originalUrl,
      },
      "Unhandled application error"
    );
  }

  // -------------------------
  // Log expected/application errors
  // -------------------------
  if (err instanceof ApiError) {
    logger.warn(
      {
        err,
        method: req.method,
        path: req.originalUrl,
        statusCode,
      },
      "Request failed"
    );
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
}