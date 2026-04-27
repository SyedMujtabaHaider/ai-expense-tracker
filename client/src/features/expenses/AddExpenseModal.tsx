import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Select } from "../../components/ui/Select";
import type { Category } from "../../types";
import { expenseService } from "./expenseService";

const schema = z.object({
  amount: z
    .string()
    .min(1, "Amount is required.")
    .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, "Amount must be greater than 0."),
  categoryId: z.string().uuid("Category is required."),
  date: z.string().min(1, "Date is required."),
  note: z.string().max(280).optional().nullable(),
});

type FormValues = z.input<typeof schema>;

type AddExpenseModalProps = {
  isOpen: boolean;
  categories: Category[];
  onClose: () => void;
  onCreated: () => Promise<void>;
};

export function AddExpenseModal({ isOpen, categories, onClose, onCreated }: AddExpenseModalProps) {
  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: "",
      categoryId: "",
      date: todayIso,
      note: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const parsed = schema.parse(values);
      await expenseService.create({
        amount: Number(parsed.amount),
        categoryId: parsed.categoryId,
        date: parsed.date,
        note: parsed.note ?? null,
      });
      toast.success("Expense added.");
      reset();
      onClose();
      await onCreated();
    } catch {
      toast.error("Failed to add expense.");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Add expense"
      onClose={() => {
        reset();
        onClose();
      }}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button isLoading={isSubmitting} type="submit" form="add-expense-form">
            Save
          </Button>
        </div>
      }
    >
      <form id="add-expense-form" className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Amount"
          inputMode="decimal"
          placeholder="Enter amount"
          error={errors.amount?.message}
          {...register("amount")}
        />
        <Select label="Category" error={errors.categoryId?.message} {...register("categoryId")}>
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon ? `${c.icon} ${c.name}` : c.name}
            </option>
          ))}
        </Select>
        <Input label="Date" type="date" error={errors.date?.message} {...register("date")} />
        <Input label="Note (optional)" error={errors.note?.message} {...register("note")} />
      </form>
    </Modal>
  );
}

