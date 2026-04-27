import type { Response } from "express";

import type { AuthenticatedRequest } from "../../types";
import { ApiError } from "../../utils/ApiError";
import { ApiResponse } from "../../utils/ApiResponse";
import { asyncHandler } from "../../utils/asyncHandler";
import { aiService } from "./ai.service.js";

export const aiController = {
  parseExpense: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.userId;
    if (!userId) {
      throw new ApiError({ statusCode: 401, message: "Unauthorized." });
    }
    const result = await aiService.parseExpense(userId, req.body);
    res.status(200).json(new ApiResponse(200, result, "Parsed."));
  }),
};

