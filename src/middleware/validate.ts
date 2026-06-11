import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";

import { AppError } from "../errors";

type Source = "body" | "query" | "params";

/**
 * Validate part of the request against a Zod schema. On success the parsed
 * value (with defaults/coercions applied) is stored on ``res.locals[source]``;
 * on failure a 400 ``AppError`` with flattened issues is forwarded.
 */
export function validate(schema: ZodSchema, source: Source = "body") {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      next(new AppError(400, "Validation failed", result.error.flatten()));
      return;
    }
    res.locals[source] = result.data;
    next();
  };
}
