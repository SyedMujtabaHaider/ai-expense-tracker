import type { Request, Response } from "express";

import { env } from "../../config/env";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { authService } from "./auth.service";
import type { AuthenticatedRequest } from "../../types";

const REFRESH_COOKIE_NAME = "refreshToken";

function setRefreshCookie(res: Response, refreshToken: string) {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/api/auth/refresh-token",
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: "/api/auth/refresh-token" });
}


export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken } = await authService.register(req.body);
    setRefreshCookie(res, refreshToken);
    res
      .status(201)
      .json(new ApiResponse(201, { user, accessToken }, "User registered."));
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    setRefreshCookie(res, refreshToken);
    res.status(200).json(new ApiResponse(200, { user, accessToken }, "Logged in."));
  }),

  refreshToken: asyncHandler(async (req: Request, res: Response) => {
    const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    if (!token) {
      throw new ApiError({ statusCode: 401, message: "Missing refresh token cookie." });
    }
    const { accessToken, refreshToken } = await authService.refresh(token);
    setRefreshCookie(res, refreshToken);
    res.status(200).json(new ApiResponse(200, { accessToken }, "Token refreshed."));
  }),

  me: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }
    const user = await authService.me(userId);
    res.status(200).json(new ApiResponse(200, { user }, "Me."));
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const token = (req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined) ?? null;
    await authService.logout(token);
    clearRefreshCookie(res);
    res.status(200).json(new ApiResponse(200, { ok: true }, "Logged out."));
  }),
};

