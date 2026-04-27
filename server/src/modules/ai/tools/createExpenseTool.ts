import { z } from "zod";

import { expenseService } from "../../expenses/expense.service";

export const createExpenseToolInputSchema = z.object({
  amount: z.number().positive(),
  categoryId: z.string().uuid(),
  date: z.string().min(1),
  note: z.string().max(280).optional().nullable(),
});

export type CreateExpenseToolInput = z.infer<typeof createExpenseToolInputSchema>;

type ToolResult =
  | {
      ok: true;
      expense: {
        id: string;
        amount: number;
        note: string | null;
        date: string;
        categoryId: string;
        categoryName: string | null;
      };
    }
  | {
      ok: false;
      message: string;
    };

export async function createExpenseTool(args: {
  userId: string;
  input: CreateExpenseToolInput;
}): Promise<ToolResult> {
  const parsed = createExpenseToolInputSchema.safeParse(args.input);
  if (!parsed.success) {
    return { ok: false, message: "Invalid tool input." };
  }

  const dt = new Date(parsed.data.date);
  if (Number.isNaN(dt.getTime())) {
    return { ok: false, message: "Invalid date." };
  }

  const expense = await expenseService.create(args.userId, {
    amount: parsed.data.amount,
    categoryId: parsed.data.categoryId,
    date: dt,
    note: parsed.data.note ?? null,
  });

  return {
    ok: true,
    expense: {
      id: expense.id,
      amount: expense.amount,
      note: expense.note,
      date: expense.date.toISOString(),
      categoryId: expense.categoryId,
      categoryName: expense.category?.name ?? null,
    },
  };
}

