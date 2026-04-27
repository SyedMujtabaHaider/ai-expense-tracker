import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

type CategoryDto = {
  id: string;
  name: string;
  icon: string | null;
  isDefault: boolean;
};

export const categoryService = {
 
  list: async (userId: string): Promise<CategoryDto[]> => {
    const categories = await prisma.category.findMany({
      where: { OR: [{ isDefault: true, userId: null }, { userId }] },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
      select: { id: true, name: true, icon: true, isDefault: true },
    });
    return categories;
  },

  create: async (
    userId: string,
    payload: { name: string; icon?: string },
  ): Promise<CategoryDto> => {
    const existing = await prisma.category.findFirst({
      where: { userId, name: payload.name },
      select: { id: true },
    });
    if (existing) {
      throw new ApiError({ statusCode: 409, message: "Category name already exists." });
    }

    const category = await prisma.category.create({
      data: { userId, name: payload.name, icon: payload.icon },
      select: { id: true, name: true, icon: true, isDefault: true },
    });
    return category;
  },

  remove: async (userId: string, categoryId: string): Promise<void> => {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true, isDefault: true, userId: true },
    });
    if (!category) {
      throw new ApiError({ statusCode: 404, message: "Category not found." });
    }
    if (category.isDefault) {
      throw new ApiError({ statusCode: 400, message: "Default categories cannot be deleted." });
    }
    if (category.userId !== userId) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }

    const expenseCount = await prisma.expense.count({
      where: { categoryId: categoryId, userId },
    });
    if (expenseCount > 0) {
      throw new ApiError({
        statusCode: 400,
        message: "Category cannot be deleted because it is used by expenses.",
      });
    }

    await prisma.category.delete({ where: { id: categoryId } });
  },
};

