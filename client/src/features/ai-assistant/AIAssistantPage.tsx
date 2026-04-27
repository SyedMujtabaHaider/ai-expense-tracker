import { useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { Card } from "../../components/ui/Card";
import { cn, formatCurrency, formatDate } from "../../lib/utils";
import { ChatBubble } from "./ChatBubble";
import { ChatInput } from "./ChatInput";
import { aiService } from "./aiService";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  meta?: string;
};

type ApiErrorPayload = {
  statusCode?: number;
  message?: string;
};

function newId(): string {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError<ApiErrorPayload>(err)) {
    const msg = err.response?.data?.message;
    if (typeof msg === "string" && msg.trim()) {
      return msg;
    }
  }
  return "I couldn’t complete that. Please try again.";
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: newId(),
      role: "assistant",
      text: "Tell me an expense in natural language, and I will add it for you. Example: “I spent 500 on food today”.",
    },
  ]);
  const [isSending, setIsSending] = useState<boolean>(false);

  const onSend = async (text: string) => {
    const userMsg: ChatMessage = { id: newId(), role: "user", text };
    setMessages((prev) => [...prev, userMsg]);

    setIsSending(true);
    try {
      const result = await aiService.parseExpense(text);
      if (result.ok) {
        const e = result.createdExpense;
        const confirm = `Created expense: ${formatCurrency(e.amount)} in ${e.categoryName ?? "category"} on ${formatDate(
          e.date,
        )}${e.note ? ` — ${e.note}` : ""}.`;
        setMessages((prev) => [
          ...prev,
          { id: newId(), role: "assistant", text: result.message },
          { id: newId(), role: "assistant", text: confirm, meta: "Expense saved" },
        ]);
      } else {
        setMessages((prev) => [...prev, { id: newId(), role: "assistant", text: result.message }]);
      }
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        { id: newId(), role: "assistant", text: msg },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const chatContainerClass = useMemo(
    () => cn("flex-1 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3"),
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">AI Assistant</h1>
          <p className="text-sm text-slate-600">Create expenses using natural language.</p>
        </div>
      </div>

      <Card title="Chat">
        <div className="flex h-[70vh] flex-col gap-3">
          <div className={chatContainerClass}>
            {messages.map((m) => (
              <ChatBubble key={m.id} role={m.role} text={m.text} meta={m.meta} />
            ))}
          </div>
          <ChatInput isSending={isSending} onSend={onSend} />
        </div>
      </Card>
    </div>
  );
}

