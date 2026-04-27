import type { AlertType, Prisma } from "@prisma/client";

import { prisma } from "../../config/db";
import { ApiError } from "../../utils/ApiError";

type ExpenseDto = {
  id: string;
  amount: number;
  note: string | null;
  date: Date;
  categoryId: string;
  category: { id: string; name: string; icon: string | null } | null;
};

type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type ExpenseListQuery = {
  month?: number;
  year?: number;
  categoryId?: string;
  page: number;
  pageSize: number;
  sortBy: "date" | "amount";
  sortOrder: "asc" | "desc";
};

type CreateExpensePayload = {
  amount: number;
  note?: string | null;
  date: Date;
  categoryId: string;
};

function startOfMonth(year: number, month: number): Date {
  return new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
}

function startOfNextMonth(year: number, month: number): Date {
  return month === 12 ? startOfMonth(year + 1, 1) : startOfMonth(year, month + 1);
}

function startOfDayUtc(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
}

function startOfNextDayUtc(d: Date): Date {
  const s = startOfDayUtc(d);
  return new Date(s.getTime() + 24 * 60 * 60 * 1000);
}

function buildDuplicateKey(type: AlertType, year: number, month: number, categoryId: string | null) {
  const cat = categoryId ?? "overall";
  return `[${type}][${year}-${String(month).padStart(2, "0")}][${cat}]`;
}


export const expenseService = {
  
  list: async (userId: string, query: ExpenseListQuery): Promise<Paginated<ExpenseDto>> => {
    const where: Prisma.ExpenseWhereInput = { userId };

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.month && query.year) {
      const from = startOfMonth(query.year, query.month);
      const to = startOfNextMonth(query.year, query.month);
      where.date = { gte: from, lt: to };
    }

    const skip = (query.page - 1) * query.pageSize;

    const [totalItems, items] = await prisma.$transaction([
      prisma.expense.count({ where }),
      prisma.expense.findMany({
        where,
        orderBy:
          query.sortBy === "amount"
            ? { amount: query.sortOrder }
            : { date: query.sortOrder },
        skip,
        take: query.pageSize,
        select: {
          id: true,
          amount: true,
          note: true,
          date: true,
          categoryId: true,
          category: { select: { id: true, name: true, icon: true } },
        },
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
    return { items, page: query.page, pageSize: query.pageSize, totalItems, totalPages };
  },

  create: async (userId: string, payload: CreateExpensePayload) => {
    const category = await prisma.category.findUnique({
      where: { id: payload.categoryId },
      select: { id: true, name: true, userId: true, isDefault: true },
    });
    if (!category) {
      throw new ApiError({ statusCode: 404, message: "Category not found." });
    }
    const isVisible = category.isDefault ? true : category.userId === userId;
    if (!isVisible) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }

    const expenseDate = payload.date;
    const year = expenseDate.getUTCFullYear();
    const month = expenseDate.getUTCMonth() + 1;

    const created = await prisma.$transaction(async (tx) => {
      const expense = await tx.expense.create({
        data: {
          userId,
          amount: payload.amount,
          note: payload.note ?? null,
          date: payload.date,
          categoryId: payload.categoryId,
        },
        select: {
          id: true,
          amount: true,
          note: true,
          date: true,
          categoryId: true,
          category: { select: { id: true, name: true, icon: true } },
        },
      });

      await runAlertChecks({
        tx,
        userId,
        categoryId: payload.categoryId,
        expenseAmount: payload.amount,
        expenseDate,
        year,
        month,
      });

      return expense;
    });

    return created;
  },

  update: async (userId: string, id: string, payload: CreateExpensePayload): Promise<ExpenseDto> => {
    const existing = await prisma.expense.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing) {
      throw new ApiError({ statusCode: 404, message: "Expense not found." });
    }
    if (existing.userId !== userId) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }

    const category = await prisma.category.findUnique({
      where: { id: payload.categoryId },
      select: { id: true, userId: true, isDefault: true },
    });
    if (!category) {
      throw new ApiError({ statusCode: 404, message: "Category not found." });
    }
    const isVisible = category.isDefault ? true : category.userId === userId;
    if (!isVisible) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }

    const expense = await prisma.expense.update({
      where: { id },
      data: {
        amount: payload.amount,
        note: payload.note ?? null,
        date: payload.date,
        categoryId: payload.categoryId,
      },
      select: {
        id: true,
        amount: true,
        note: true,
        date: true,
        categoryId: true,
        category: { select: { id: true, name: true, icon: true } },
      },
    });
    return expense;
  },

  remove: async (userId: string, id: string): Promise<void> => {
    const existing = await prisma.expense.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing) {
      throw new ApiError({ statusCode: 404, message: "Expense not found." });
    }
    if (existing.userId !== userId) {
      throw new ApiError({ statusCode: 403, message: "Forbidden." });
    }
    await prisma.expense.delete({ where: { id } });
  },
};

type AlertContext = {
  tx: Prisma.TransactionClient;
  userId: string;
  categoryId: string;
  expenseAmount: number;
  expenseDate: Date;
  year: number;
  month: number;
};

async function createAlertIfNotExists(args: {
  tx: Prisma.TransactionClient;
  userId: string;
  type: AlertType;
  message: string;
  dayStart: Date;
  dayEnd: Date;
  dedupePrefix: string;
}) {
  const existing = await args.tx.alert.findFirst({
    where: {
      userId: args.userId,
      type: args.type,
      createdAt: { gte: args.dayStart, lt: args.dayEnd },
      message: { startsWith: args.dedupePrefix },
    },
    select: { id: true },
  });
  if (existing) {
    return;
  }

  await args.tx.alert.create({
    data: {
      userId: args.userId,
      type: args.type,
      message: `${args.dedupePrefix} ${args.message}`,
    },
  });
}

async function runAlertChecks(ctx: AlertContext): Promise<void> {
  const monthStart = startOfMonth(ctx.year, ctx.month);
  const nextMonthStart = startOfNextMonth(ctx.year, ctx.month);

  const dayStart = startOfDayUtc(ctx.expenseDate);
  const dayEnd = startOfNextDayUtc(ctx.expenseDate);

  const categoryName =
    (
      await ctx.tx.category.findUnique({
        where: { id: ctx.categoryId },
        select: { name: true },
      })
    )?.name ?? null;
  const categoryLabel = categoryName ? `Category: ${categoryName}` : `Category ID: ${ctx.categoryId}`;

  const budgets = await ctx.tx.budget.findMany({
    where: {
      userId: ctx.userId,
      year: ctx.year,
      month: ctx.month,
      OR: [{ categoryId: null }, { categoryId: ctx.categoryId }],
    },
    select: { categoryId: true, limit: true },
  });

  const overallBudget = budgets.find((b) => b.categoryId === null)?.limit ?? null;
  const categoryBudget = budgets.find((b) => b.categoryId === ctx.categoryId)?.limit ?? null;

  const [categoryTotalAgg, overallTotalAgg] = await Promise.all([
    ctx.tx.expense.aggregate({
      where: {
        userId: ctx.userId,
        categoryId: ctx.categoryId,
        date: { gte: monthStart, lt: nextMonthStart },
      },
      _sum: { amount: true },
    }),
    ctx.tx.expense.aggregate({
      where: { userId: ctx.userId, date: { gte: monthStart, lt: nextMonthStart } },
      _sum: { amount: true },
    }),
  ]);

  const categoryTotal = categoryTotalAgg._sum.amount ?? 0;
  const overallTotal = overallTotalAgg._sum.amount ?? 0;

  if (categoryBudget !== null && categoryBudget > 0) {
    const ratio = categoryTotal / categoryBudget;
    if (ratio >= 0.8 && ratio < 1) {
      const prefix = buildDuplicateKey("NEAR_LIMIT", ctx.year, ctx.month, ctx.categoryId);
      await createAlertIfNotExists({
        tx: ctx.tx,
        userId: ctx.userId,
        type: "NEAR_LIMIT",
        message: `You are near your category budget limit. ${categoryLabel}.`,
        dayStart,
        dayEnd,
        dedupePrefix: prefix,
      });
    }
    if (categoryTotal > categoryBudget) {
      const prefix = buildDuplicateKey("EXCEEDED", ctx.year, ctx.month, ctx.categoryId);
      await createAlertIfNotExists({
        tx: ctx.tx,
        userId: ctx.userId,
        type: "EXCEEDED",
        message: `You exceeded your category budget limit. ${categoryLabel}.`,
        dayStart,
        dayEnd,
        dedupePrefix: prefix,
      });
    }
  }

  if (overallBudget !== null && overallBudget > 0) {
    const ratio = overallTotal / overallBudget;
    if (ratio >= 0.8 && ratio < 1) {
      const prefix = buildDuplicateKey("NEAR_LIMIT", ctx.year, ctx.month, null);
      await createAlertIfNotExists({
        tx: ctx.tx,
        userId: ctx.userId,
        type: "NEAR_LIMIT",
        message: `You are near your overall monthly budget limit. Overall budget for ${ctx.year}-${String(ctx.month).padStart(2, "0")}.`,
        dayStart,
        dayEnd,
        dedupePrefix: prefix,
      });
    }
    if (overallTotal > overallBudget) {
      const prefix = buildDuplicateKey("EXCEEDED", ctx.year, ctx.month, null);
      await createAlertIfNotExists({
        tx: ctx.tx,
        userId: ctx.userId,
        type: "EXCEEDED",
        message: `You exceeded your overall monthly budget limit. Overall budget for ${ctx.year}-${String(ctx.month).padStart(2, "0")}.`,
        dayStart,
        dayEnd,
        dedupePrefix: prefix,
      });
    }
  }

  const last30Days = new Date(ctx.expenseDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  const avgAgg = await ctx.tx.expense.aggregate({
    where: {
      userId: ctx.userId,
      categoryId: ctx.categoryId,
      date: { gte: last30Days, lt: ctx.expenseDate },
    },
    _avg: { amount: true },
  });
  const avg = avgAgg._avg.amount ?? null;
  if (avg !== null && avg > 0 && ctx.expenseAmount > 2 * avg) {
    const prefix = buildDuplicateKey("UNUSUAL", ctx.year, ctx.month, ctx.categoryId);
    await createAlertIfNotExists({
      tx: ctx.tx,
      userId: ctx.userId,
      type: "UNUSUAL",
      message: `Unusual expense detected for this category. ${categoryLabel}.`,
      dayStart,
      dayEnd,
      dedupePrefix: prefix,
    });
  }
}

