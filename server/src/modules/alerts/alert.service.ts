import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

type AlertDto = {
  id: string;
  message: string;
  type: "NEAR_LIMIT" | "EXCEEDED" | "UNUSUAL";
  isRead: boolean;
  createdAt: Date;
};

export const alertService = {
  list: async (userId: string): Promise<AlertDto[]> => {
    const alerts = await prisma.alert.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { id: true, message: true, type: true, isRead: true, createdAt: true },
    });
    return alerts;
  },

  markRead: async (userId: string, id: string): Promise<AlertDto> => {
    const existing = await prisma.alert.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing) {
      throw new ApiError({ statusCode: 404, message: "Alert not found." });
    }
    if (existing.userId !== userId) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }

    const alert = await prisma.alert.update({
      where: { id },
      data: { isRead: true },
      select: { id: true, message: true, type: true, isRead: true, createdAt: true },
    });
    return alert;
  },

  remove: async (userId: string, id: string): Promise<void> => {
    const existing = await prisma.alert.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing) {
      throw new ApiError({ statusCode: 404, message: "Alert not found." });
    }
    if (existing.userId !== userId) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }

    await prisma.alert.delete({ where: { id } });
  },
};

