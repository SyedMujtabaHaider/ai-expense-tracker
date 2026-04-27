import { cn } from "../../lib/utils";

type ChatBubbleProps = {
  role: "user" | "assistant";
  text: string;
  meta?: string;
};


export function ChatBubble({ role, text, meta }: ChatBubbleProps) {
  const isUser = role === "user";
  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
          isUser ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-900",
        )}
      >
        <p className="whitespace-pre-wrap">{text}</p>
        {meta ? <p className={cn("mt-1 text-xs", isUser ? "text-white/70" : "text-slate-500")}>{meta}</p> : null}
      </div>
    </div>
  );
}

