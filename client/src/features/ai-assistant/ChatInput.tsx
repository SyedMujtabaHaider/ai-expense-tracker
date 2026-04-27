import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

const schema = z.object({
  message: z.string().min(1, "Type a message.").max(2000),
});

type FormValues = z.infer<typeof schema>;

type ChatInputProps = {
  isSending: boolean;
  onSend: (message: string) => Promise<void>;
};


export function ChatInput({ isSending, onSend }: ChatInputProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { message: "" },
  });

  const submit = async (values: FormValues) => {
    await onSend(values.message);
    reset({ message: "" });
  };

  return (
    <form className="flex gap-2" onSubmit={handleSubmit(submit)}>
      <div className="flex-1">
        <Input
          placeholder="e.g. I spent 500 on food today"
          error={errors.message?.message}
          {...register("message")}
        />
      </div>
      <Button type="submit" isLoading={isSending}>
        Send
      </Button>
    </form>
  );
}

