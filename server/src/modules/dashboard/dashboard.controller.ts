import type { Response } from "express";
import { z } from "zod";

import type { AuthenticatedRequest } from "../../types";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { dashboardService } from "./dashboard.service";

const querySchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(3000).optional(),
});

export const dashboardController = {
  summary: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }

    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new ApiError({ statusCode: 400, message: "Invalid query parameters." });
    }

    const summary = await dashboardService.getSummary(userId, parsed.data);
    res.status(200).json(new ApiResponse(200, { summary }, "Dashboard."));
  }),
};

