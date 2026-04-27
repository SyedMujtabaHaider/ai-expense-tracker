import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Select, Input, Button } from "../../components/ui";
import type { Category } from "../../types";

const schema = z.object({
  month: z.string().optional(),
  year: z.string().optional(),
  categoryId: z.string().optional(),
  sortBy: z.enum(["date", "amount"]),
  sortOrder: z.enum(["asc", "desc"]),
});

type FormValues = z.input<typeof schema>;

type ExpenseFiltersProps = {
  categories: Category[];
  defaultMonth?: number;
  defaultYear?: number;
  onChange: (next: {
    month?: number;
    year?: number;
    categoryId?: string;
    sortBy: "date" | "amount";
    sortOrder: "asc" | "desc";
  }) => void;
};

export function ExpenseFilters({ categories, defaultMonth, defaultYear, onChange }: ExpenseFiltersProps) {
  const monthOptions = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);
  const yearOptions = useMemo(() => {
    const y = new Date().getUTCFullYear();
    const start = y - 5;
    const end = y + 1;
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      month: defaultMonth ? String(defaultMonth) : "",
      year: defaultYear ? String(defaultYear) : "",
      categoryId: "",
      sortBy: "date",
      sortOrder: "desc",
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const values = watch();

  useEffect(() => {
    const parsedMonth = values.month ? Number(values.month) : undefined;
    const parsedYear = values.year ? Number(values.year) : undefined;
    onChange({
      month: Number.isFinite(parsedMonth) ? parsedMonth : undefined,
      year: Number.isFinite(parsedYear) ? parsedYear : undefined,
      categoryId: values.categoryId ? values.categoryId : undefined,
      sortBy: values.sortBy,
      sortOrder: values.sortOrder,
    });
  }, [values.month, values.year, values.categoryId, values.sortBy, values.sortOrder, onChange]);

  return (
    <form
      className="grid grid-cols-1 gap-3 md:grid-cols-6"
      onSubmit={handleSubmit(() => Promise.resolve())}
    >
      <Select label="Month" {...register("month")}>
        <option value="">All</option>
        {monthOptions.map((m) => (
          <option key={m} value={String(m)}>
            {m}
          </option>
        ))}
      </Select>
      <Select label="Year" {...register("year")}>
        <option value="">All</option>
        {yearOptions.map((y) => (
          <option key={y} value={String(y)}>
            {y}
          </option>
        ))}
      </Select>
      <Select label="Category" {...register("categoryId")}>
        <option value="">All</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.icon ? `${c.icon} ${c.name}` : c.name}
          </option>
        ))}
      </Select>
      <Select label="Sort by" {...register("sortBy")}>
        <option value="date">Date</option>
        <option value="amount">Amount</option>
      </Select>
      <Select label="Order" {...register("sortOrder")}>
        <option value="desc">Desc</option>
        <option value="asc">Asc</option>
      </Select>
      <div className="flex items-end gap-2">
        <Input label=" " value="" readOnly className="hidden" />
        <Button variant="secondary" size="md" disabled={isSubmitting} className="w-full">
          Applied
        </Button>
      </div>
    </form>
  );
}

