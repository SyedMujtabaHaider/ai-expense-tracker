import type { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";
import type { AuthenticatedRequest, JwtUser } from "../types";

export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next(new ApiError({ statusCode: 401, message: "Missing Authorization header." }));
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return next(new ApiError({ statusCode: 401, message: "Invalid Authorization header." }));
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtUser;
    if (!payload.userId) {
      return next(new ApiError({ statusCode: 401, message: "Invalid token payload." }));
    }
    req.user = { userId: payload.userId };
    return next();
  } catch {
    return next(new ApiError({ statusCode: 401, message: "Invalid or expired token." }));
  }
}

