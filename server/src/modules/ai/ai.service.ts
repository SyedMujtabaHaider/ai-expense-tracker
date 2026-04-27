import axios from "axios";
import { z } from "zod";

import { prisma } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { createExpenseTool } from "./tools/createExpenseTool";
import { ChatOpenAI } from "@langchain/openai";
import { MessagesAnnotation, StateGraph, START, END } from "@langchain/langgraph";
import { AIMessage, HumanMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";

type ParseExpensePayload = {
  message: string;
};

type AiSettings = {
  apiKey: string;
  model: string;
  systemPrompt: string | null;
  baseURL: string;
};

type ParsedExpense = {
  amount: number;
  categoryId: string;
  date: string;
  note: string | null;
};

type AiParseResult =
  | { ok: true; message: string; createdExpense: ParsedExpense & { id: string; categoryName: string | null } }
  | { ok: false; message: string };

const parseOutputSchema = z.object({
  amount: z.number().positive(),
  categoryId: z.string().uuid(),
  date: z.string().min(1),
  note: z.string().nullable().optional(),
});

function formatUtcDateYYYYMMDD(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDaysUtc(d: Date, days: number): Date {
  return new Date(d.getTime() + days * 24 * 60 * 60 * 1000);
}

export const aiService = {

  parseExpense: async (userId: string, payload: ParseExpensePayload): Promise<AiParseResult> => {
    const msg = payload.message.trim();
    if (!msg) {
      throw new ApiError({ statusCode: 400, message: "Message is required." });
    }

    const settings = await getAiSettings(userId);
    const categories = await prisma.category.findMany({
      where: { OR: [{ isDefault: true, userId: null }, { userId }] },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
      select: { id: true, name: true },
    });

    const createExpense = tool(
      async (input: unknown) => {
        const parsed = parseOutputSchema.safeParse(input);
        if (!parsed.success) {
          return JSON.stringify({ ok: false, message: "Invalid expense payload for tool." });
        }
        const created = await createExpenseTool({ userId, input: parsed.data });
        return JSON.stringify(created);
      },
      {
        name: "create_expense",
        description:
          "Create an expense for the current user. Input must include amount, categoryId, date (ISO), and optional note.",
        schema: parseOutputSchema,
      },
    );

    const model = new ChatOpenAI({
      apiKey: settings.apiKey,
      model: settings.model,
      temperature: 0,
      configuration: { baseURL: settings.baseURL },
    }).bindTools([createExpense]);

    const todayUtc = formatUtcDateYYYYMMDD(new Date());
    const yesterdayUtc = formatUtcDateYYYYMMDD(addDaysUtc(new Date(), -1));
    const systemPrompt = [
      settings.systemPrompt?.trim() ? settings.systemPrompt.trim() : null,
      `Today (UTC date) is: ${todayUtc}.`,
      `Yesterday (UTC date) is: ${yesterdayUtc}.`,
      "You are an expense tracking assistant.",
      "Your job: convert the user's message into a structured expense and create it by calling the create_expense tool.",
      "Rules:",
      "- Always call create_expense when you have enough information.",
      "- If missing amount or category, ask a short clarifying question instead of guessing.",
      `- Date: if user says "today", use ${todayUtc}. If user says "yesterday", use ${yesterdayUtc}.`,
      `- Date: if the user does not mention a date, default to ${todayUtc}.`,
      "- Date must be in UTC format: YYYY-MM-DD.",
      "- Choose categoryId from the provided categories list by matching category names.",
      "- Note should be a short human-friendly summary (optional).",
      `Categories: ${categories.map((c) => `${c.name} (${c.id})`).join(", ")}`,
    ]
      .filter((x): x is string => x !== null)
      .join("\n");

    const graph = new StateGraph(MessagesAnnotation)
      .addNode("agent", async (state: typeof MessagesAnnotation.State) => {
        const response = await model.invoke(state.messages);
        return { messages: [response] };
      })
      .addNode("tools", async (state: typeof MessagesAnnotation.State) => {
        const last = state.messages[state.messages.length - 1];
        if (!(last instanceof AIMessage)) {
          return { messages: [] };
        }

        const toolCalls = last.tool_calls ?? [];
        const results: ToolMessage[] = [];

        for (let i = 0; i < toolCalls.length; i += 1) {
          const call = toolCalls[i];
          if (!call) {
            continue;
          }
          const callId = typeof call.id === "string" && call.id ? call.id : `tool_call_${i}`;
          if (call.name !== "create_expense") {
            results.push(new ToolMessage("Unsupported tool.", callId));
            continue;
          }

          const parsedInput = parseOutputSchema.safeParse(call.args);
          if (!parsedInput.success) {
            results.push(
              new ToolMessage(JSON.stringify({ ok: false, message: "Invalid tool args." }), callId),
            );
            continue;
          }

          const out = await createExpenseTool({ userId, input: parsedInput.data });
          results.push(new ToolMessage(JSON.stringify(out), callId));
        }

        return { messages: results };
      })
      .addEdge(START, "agent")
      .addConditionalEdges("agent", (state: typeof MessagesAnnotation.State) => {
        const last = state.messages[state.messages.length - 1];
        if (last instanceof AIMessage) {
          const hasToolCalls = (last.tool_calls ?? []).length > 0;
          return hasToolCalls ? "tools" : END;
        }
        return END;
      })
      .addEdge("tools", "agent");

    const compiled = graph.compile();

    const result = await (async () => {
      try {
        return await compiled.invoke({
          messages: [new SystemMessage(systemPrompt), new HumanMessage(msg)],
        });
      } catch (err: unknown) {
        throw toAiFriendlyApiError(err);
      }
    })();

    const toolMessages = result.messages.filter((m) => m instanceof ToolMessage) as ToolMessage[];
    const lastTool = toolMessages.length > 0 ? toolMessages[toolMessages.length - 1] : null;
    if (lastTool) {
      try {
        const parsed = JSON.parse(String(lastTool.content)) as unknown;
        const toolOkSchema = z.object({
          ok: z.boolean(),
          expense: z
            .object({
              id: z.string().uuid(),
              amount: z.number(),
              note: z.string().nullable(),
              date: z.string(),
              categoryId: z.string().uuid(),
              categoryName: z.string().nullable(),
            })
            .optional(),
          message: z.string().optional(),
        });
        const toolParsed = toolOkSchema.safeParse(parsed);
        if (toolParsed.success && toolParsed.data.ok && toolParsed.data.expense) {
          return {
            ok: true,
            message: "Expense created successfully.",
            createdExpense: {
              id: toolParsed.data.expense.id,
              amount: toolParsed.data.expense.amount,
              note: toolParsed.data.expense.note,
              date: toolParsed.data.expense.date,
              categoryId: toolParsed.data.expense.categoryId,
              categoryName: toolParsed.data.expense.categoryName,
            },
          };
        }
        if (toolParsed.success && !toolParsed.data.ok) {
          return { ok: false, message: toolParsed.data.message ?? "Failed to create expense." };
        }
      } catch {
      }
    }

    const last = result.messages[result.messages.length - 1];
    if (last instanceof AIMessage && typeof last.content === "string" && last.content.trim()) {
      return { ok: false, message: last.content };
    }

    return { ok: false, message: "I need more information to create the expense." };
  },
};

function toAiFriendlyApiError(err: unknown): ApiError {
  const message =
    err instanceof Error && typeof err.message === "string" ? err.message : "";

  if (message.includes("429") || message.toLowerCase().includes("quota")) {
    return new ApiError({
      statusCode: 502,
      message: "Your free OpenAI quota is exceeded.",
    });
  }

  return new ApiError({
    statusCode: 500,
    message: "I couldn’t complete that. Please try again.",
  });
}

async function getAiSettings(userId: string): Promise<AiSettings> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { aiSystemPrompt: true },
  });
  if (!user) {
    throw new ApiError({ statusCode: 404, message: "User not found." });
  }
  if (!env.AI_API_KEY) {
    throw new ApiError({
      statusCode: 500,
      message: "AI is not configured on the server. Set AI_API_KEY in server/.env and restart the server.",
    });
  }
  const baseURL =
    env.AI_BASE_URL ??
    (env.AI_PROVIDER === "groq" ? "https://api.groq.com/openai/v1" : "https://api.openai.com/v1");
  return {
    apiKey: env.AI_API_KEY,
    model: env.AI_MODEL,
    systemPrompt: (user.aiSystemPrompt ?? env.AI_SYSTEM_PROMPT ?? null) as string | null,
    baseURL,
  };
}

