import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { budgetService } from "./budgetService";

const schema = z.object({
  limit: z
    .string()
    .min(1, "Budget limit is required.")
    .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, "Budget limit must be greater than 0."),
});

type FormValues = z.input<typeof schema>;

type SetBudgetFormProps = {
  month: number;
  year: number;
  existingLimit: number | null;
  onSaved: () => Promise<void>;
};


export function SetBudgetForm({ month, year, existingLimit, onSaved }: SetBudgetFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { limit: existingLimit !== null ? String(existingLimit) : "" },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const parsed = schema.parse(values);
      await budgetService.upsert({ month, year, limit: Number(parsed.limit), categoryId: null });
      toast.success("Budget saved.");
      await onSaved();
    } catch {
      toast.error("Failed to save budget.");
    }
  };

  return (
    <form className="flex flex-col gap-3 md:flex-row md:items-end" onSubmit={handleSubmit(onSubmit)}>
      <div className="flex-1">
        <Input
          label="Overall monthly budget"
          inputMode="decimal"
          error={errors.limit?.message}
          {...register("limit")}
        />
      </div>
      <Button isLoading={isSubmitting} type="submit">
        Save
      </Button>
    </form>
  );
}

