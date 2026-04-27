import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";

import { ApiError } from "../utils/ApiError";
import type { Validated } from "../types";

type ValidationTarget = "body" | "query" | "params";

export function validate(schema: ZodSchema, target: ValidationTarget = "body") {
  return (req: Request, _res: Response, next: NextFunction) => {
    const data = target === "body" ? req.body : target === "query" ? req.query : req.params;
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const details: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "root";
        details[key] = issue.message;
      }
      return next(
        new ApiError({
          statusCode: 400,
          message: "Validation error.",
          details,
        }),
      );
    }

    if (target === "body") {
      req.body = parsed.data;
    } else {
      const withValidated = req as Request & { validated?: Validated };
      withValidated.validated = {
        ...(withValidated.validated ?? {}),
        ...(target === "query" ? { query: parsed.data } : {}),
        ...(target === "params" ? { params: parsed.data } : {}),
      };
    }

    return next();
  };
}

