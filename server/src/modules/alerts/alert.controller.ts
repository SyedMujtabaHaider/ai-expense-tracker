import type { Response } from "express";

import type { AuthenticatedRequest } from "../../types";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { alertService } from "./alert.service";
import { requireParam } from "../../utils/params";


export const alertController = {
  list: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const alerts = await alertService.list(userId);
    res.status(200).json(new ApiResponse(200, { alerts }, "Alerts."));
  }),

  markRead: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const params = req.validated?.params as { id?: string } | undefined;
    const id = requireParam(params?.id ?? req.params.id, "id");
    const alert = await alertService.markRead(userId, id);
    res.status(200).json(new ApiResponse(200, { alert }, "Alert marked as read."));
  }),

  remove: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const params = req.validated?.params as { id?: string } | undefined;
    const id = requireParam(params?.id ?? req.params.id, "id");
    await alertService.remove(userId, id);
    res.status(200).json(new ApiResponse(200, { ok: true }, "Alert deleted."));
  }),
};

