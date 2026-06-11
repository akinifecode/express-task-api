import type { NextFunction, Request, Response } from "express";

import { AppError } from "../errors";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message, details: err.details });
    return;
  }
  // Unexpected error — log and return a generic 500.
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}
