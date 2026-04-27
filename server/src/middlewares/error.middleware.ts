import type { NextFunction, Request, Response } from "express";

import { logger } from "../config/logger";
import { ApiError } from "../utils/ApiError";

type ErrorResponse = {
  statusCode: number;
  message: string;
  details?: Record<string, string>;
};

export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  const isApiError = err instanceof ApiError;
  const inferredStatusCode = inferHttpStatusCode(err);
  const inferredMessage = inferErrorMessage(err);
  const statusCode = isApiError ? err.statusCode : inferredStatusCode ?? 500;
  const message = isApiError ? err.message : inferredMessage ?? "Internal server error.";
  const details = isApiError ? err.details : undefined;

  if (!isApiError) {
    logger.error("Unhandled error", { err: serializeUnknownError(err) });
  }

  const payload: ErrorResponse = {
    statusCode,
    message,
    ...(details ? { details } : {}),
  };

  return res.status(statusCode).json(payload);
}

function inferHttpStatusCode(err: unknown): number | null {
  if (typeof err !== "object" || err === null) {
    return null;
  }

  const record = err as Record<string, unknown>;
  const direct = record["statusCode"] ?? record["status"];
  if (typeof direct === "number" && Number.isInteger(direct) && direct >= 400 && direct <= 599) {
    return direct;
  }

  const response = record["response"];
  if (typeof response === "object" && response !== null) {
    const responseRecord = response as Record<string, unknown>;
    const status = responseRecord["status"];
    if (typeof status === "number" && Number.isInteger(status) && status >= 400 && status <= 599) {
      return status;
    }
  }

  return null;
}

function inferErrorMessage(err: unknown): string | null {
  if (err instanceof Error && typeof err.message === "string" && err.message.trim()) {
    return err.message;
  }

  if (typeof err !== "object" || err === null) {
    return null;
  }

  const record = err as Record<string, unknown>;
  const msg = record["message"];
  if (typeof msg === "string" && msg.trim()) {
    return msg;
  }

  const response = record["response"];
  if (typeof response === "object" && response !== null) {
    const responseRecord = response as Record<string, unknown>;
    const data = responseRecord["data"];
    if (typeof data === "object" && data !== null) {
      const dataRecord = data as Record<string, unknown>;
      const dataMessage = dataRecord["message"];
      if (typeof dataMessage === "string" && dataMessage.trim()) {
        return dataMessage;
      }
      const error = dataRecord["error"];
      if (typeof error === "string" && error.trim()) {
        return error;
      }
    }
  }

  return null;
}

function serializeUnknownError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    return {
      name: err.name,
      message: err.message,
      stack: err.stack,
      ...(err.cause ? { cause: String(err.cause) } : {}),
    };
  }
  if (typeof err === "string") {
    return { message: err };
  }
  if (typeof err === "object" && err !== null) {
    try {
      return JSON.parse(JSON.stringify(err)) as Record<string, unknown>;
    } catch {
      return { message: "Non-serializable error object." };
    }
  }
  return { message: String(err) };
}

