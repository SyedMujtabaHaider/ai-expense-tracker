import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import type { Category } from "../../types";
import { budgetService } from "./budgetService";

const schema = z.object({
  categoryId: z.string().uuid("Choose a category."),
  limit: z
    .string()
    .min(1, "Limit is required.")
    .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, "Limit must be greater than 0."),
});

type FormValues = z.input<typeof schema>;

type SetCategoryBudgetFormProps = {
  month: number;
  year: number;
  categories: Category[];
  onSaved: () => Promise<void>;
};

export function SetCategoryBudgetForm({ month, year, categories, onSaved }: SetCategoryBudgetFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { categoryId: "", limit: "" },
  });

  const onSubmit = async (values: FormValues) => {
    const parsed = schema.parse(values);
    try {
      await budgetService.upsert({
        month,
        year,
        limit: Number(parsed.limit),
        categoryId: parsed.categoryId,
      });
      toast.success("Category budget saved.");
      reset({ categoryId: "", limit: "" });
      await onSaved();
    } catch {
      toast.error("Failed to save category budget.");
    }
  };

  return (
    <form className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end" onSubmit={handleSubmit(onSubmit)}>
      <div className="min-w-50 flex-1">
        <Select label="Category" error={errors.categoryId?.message} {...register("categoryId")}>
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {(c.icon ? `${c.icon} ` : "") + c.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="min-w-40 flex-1">
        <Input
          label="Monthly limit"
          inputMode="decimal"
          error={errors.limit?.message}
          {...register("limit")}
        />
      </div>
      <Button type="submit" isLoading={isSubmitting}>
        Save category budget
      </Button>
    </form>
  );
}

type CategoryBudgetLimitEditorProps = {
  budgetId: string;
  limit: number;
  onSaved: () => Promise<void>;
};


export function CategoryBudgetLimitEditor({ budgetId, limit, onSaved }: CategoryBudgetLimitEditorProps) {
  const [value, setValue] = useState<string>(String(limit));
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setValue(String(limit));
  }, [budgetId, limit]);

  const save = async () => {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) {
      toast.error("Enter a valid limit greater than 0.");
      return;
    }
    setLoading(true);
    try {
      await budgetService.update(budgetId, { limit: n });
      toast.success("Category budget updated.");
      await onSaved();
    } catch {
      toast.error("Failed to update category budget.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end">
      <div className="min-w-35 flex-1">
        <Input label="Update limit" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
      </div>
      <Button variant="secondary" size="sm" type="button" isLoading={loading} onClick={() => void save()}>
        Update limit
      </Button>
    </div>
  );
}
