import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

type BudgetDto = {
  id: string;
  limit: number;
  month: number;
  year: number;
  categoryId: string | null;
};


export const budgetService = {
  
  list: async (userId: string): Promise<BudgetDto[]> => {
    const budgets = await prisma.budget.findMany({
      where: { userId },
      orderBy: [{ year: "desc" }, { month: "desc" }],
      select: { id: true, limit: true, month: true, year: true, categoryId: true },
    });
    return budgets;
  },

  upsert: async (
    userId: string,
    payload: { limit: number; month: number; year: number; categoryId?: string | null },
  ): Promise<BudgetDto> => {
    const categoryId = payload.categoryId ?? null;

    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: categoryId },
        select: { id: true, userId: true, isDefault: true },
      });
      if (!category) {
        throw new ApiError({ statusCode: 404, message: "Category not found." });
      }
      const isVisible = category.isDefault ? true : category.userId === userId;
      if (!isVisible) {
        throw new ApiError({ statusCode: 403, message: "Forbidden." });
      }
    }

    const existing = await prisma.budget.findFirst({
      where: { userId, year: payload.year, month: payload.month, categoryId },
      select: { id: true },
    });

    if (!existing) {
      const created = await prisma.budget.create({
        data: {
          userId,
          year: payload.year,
          month: payload.month,
          categoryId,
          limit: payload.limit,
        },
        select: { id: true, limit: true, month: true, year: true, categoryId: true },
      });
      return created;
    }

    const updated = await prisma.budget.update({
      where: { id: existing.id },
      data: { limit: payload.limit },
      select: { id: true, limit: true, month: true, year: true, categoryId: true },
    });
    return updated;
  },

  updateById: async (userId: string, id: string, payload: { limit: number }) => {
    const existing = await prisma.budget.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing) {
      throw new ApiError({ statusCode: 404, message: "Budget not found." });
    }
    if (existing.userId !== userId) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }

    const budget = await prisma.budget.update({
      where: { id },
      data: { limit: payload.limit },
      select: { id: true, limit: true, month: true, year: true, categoryId: true },
    });
    return budget;
  },
};

