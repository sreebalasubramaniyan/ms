import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { NotFoundError } from "../services/task.service";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // 1. Zod Input Validation Failure -> 400 Bad Request
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "ValidationError",
      message: "Invalid request payload",
      details: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  // 2. Domain Not Found Error -> 404 Not Found
  if (err instanceof NotFoundError) {
    res.status(404).json({
      error: "NotFoundError",
      message: err.message,
    });
    return;
  }

  // 3. Unexpected Crash -> 500 Internal Server Error
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "InternalServerError",
    message: "An unexpected error occurred",
  });
}