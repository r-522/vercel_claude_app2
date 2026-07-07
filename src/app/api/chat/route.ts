import { createAnthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import {
  DEFAULT_EFFORT_ID,
  DEFAULT_MODEL_ID,
  SYSTEM_PROMPT,
  getEffortById,
  getModelById,
  isAllowedEffortId,
  isAllowedModelId,
} from "@/lib/constants";

export const runtime = "nodejs";

interface ChatRequestBody {
  messages: UIMessage[];
  modelId?: unknown;
  effortId?: unknown;
  thinkingEnabled?: unknown;
  webSearchEnabled?: unknown;
}

export async function POST(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: ChatRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const modelId = isAllowedModelId(body.modelId) ? body.modelId : DEFAULT_MODEL_ID;
  const effortId = isAllowedEffortId(body.effortId) ? body.effortId : DEFAULT_EFFORT_ID;
  const model = getModelById(modelId);
  const effort = getEffortById(effortId);
  const thinkingEnabled = Boolean(body.thinkingEnabled) && model.supportsThinking;
  const webSearchEnabled = Boolean(body.webSearchEnabled);

  const anthropic = createAnthropic({ apiKey });

  const tools = webSearchEnabled
    ? {
        web_search: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
      }
    : undefined;

  const result = streamText({
    model: anthropic(model.id),
    system: SYSTEM_PROMPT,
    messages: await convertToModelMessages(body.messages),
    tools,
    temperature: thinkingEnabled ? undefined : effort.temperature,
    providerOptions: {
      anthropic: thinkingEnabled
        ? {
            thinking: { type: "enabled", budgetTokens: effort.budgetTokens },
          }
        : {},
    },
  });

  return result.toUIMessageStreamResponse({ sendReasoning: true });
}
