import { prisma } from "../../config/db";

type DashboardSummary = {
  month: number;
  year: number;
  totalThisMonth: number;
  unreadAlertsCount: number;
  budgetOverallLimit: number | null;
  budgetOverallRemaining: number | null;
  topCategory: { categoryId: string; name: string; total: number } | null;
  spendingByCategory: Array<{ categoryId: string; name: string; total: number }>;
  recentExpenses: Array<{
    id: string;
    amount: number;
    note: string | null;
    date: Date;
    category: { id: string; name: string; icon: string | null };
  }>;
};

function startOfMonthUtc(year: number, month: number): Date {
  return new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
}

function startOfNextMonthUtc(year: number, month: number): Date {
  return month === 12 ? startOfMonthUtc(year + 1, 1) : startOfMonthUtc(year, month + 1);
}

export const dashboardService = {
  getSummary: async (userId: string, args?: { month?: number; year?: number }): Promise<DashboardSummary> => {
    const now = new Date();
    const month = args?.month ?? now.getUTCMonth() + 1;
    const year = args?.year ?? now.getUTCFullYear();

    const from = startOfMonthUtc(year, month);
    const to = startOfNextMonthUtc(year, month);

    const [unreadAlertsCount, totalAgg, overallBudget, recentExpenses] = await prisma.$transaction([
      prisma.alert.count({ where: { userId, isRead: false } }),
      prisma.expense.aggregate({
        where: { userId, date: { gte: from, lt: to } },
        _sum: { amount: true },
      }),
      prisma.budget.findFirst({
        where: { userId, year, month, categoryId: null },
        select: { limit: true },
      }),
      prisma.expense.findMany({
        where: { userId },
        orderBy: { date: "desc" },
        take: 5,
        select: {
          id: true,
          amount: true,
          note: true,
          date: true,
          category: { select: { id: true, name: true, icon: true } },
        },
      }),
    ]);

    const totalThisMonth = totalAgg._sum.amount ?? 0;
    const budgetOverallLimit = overallBudget?.limit ?? null;
    const budgetOverallRemaining =
      budgetOverallLimit !== null ? Math.max(0, budgetOverallLimit - totalThisMonth) : null;

    const grouped = await prisma.expense.groupBy({
      by: ["categoryId"],
      where: { userId, date: { gte: from, lt: to } },
      _sum: { amount: true },
      orderBy: [{ _sum: { amount: "desc" } }],
    });

    const categoryIds = grouped.map((g) => g.categoryId);
    const categories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true },
    });

    const nameById = new Map(categories.map((c) => [c.id, c.name] as const));
    const spendingByCategory = grouped.map((g) => ({
      categoryId: g.categoryId,
      name: nameById.get(g.categoryId) ?? "Unknown",
      total: g._sum.amount ?? 0,
    }));

    const top = spendingByCategory.length > 0 ? spendingByCategory[0] : null;

    return {
      month,
      year,
      totalThisMonth,
      unreadAlertsCount,
      budgetOverallLimit,
      budgetOverallRemaining,
      topCategory: top ? { categoryId: top.categoryId, name: top.name, total: top.total } : null,
      spendingByCategory,
      recentExpenses,
    };
  },
};

