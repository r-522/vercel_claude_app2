import { createAnthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import {
  DEFAULT_EFFORT_ID,
  DEFAULT_MODEL_ID,
  getEffortById,
  getModelById,
  isAllowedEffortId,
  isAllowedModelId,
} from "@/lib/constants";

export const runtime = "nodejs";

interface CodeContextFile {
  path: string;
  content: string;
}

interface CodeRequestBody {
  messages: UIMessage[];
  modelId?: unknown;
  effortId?: unknown;
  contextFiles?: CodeContextFile[];
  repoFullName?: string;
  branch?: string;
}

const CODE_SYSTEM_PROMPT = `あなたはコードレビューとリファクタリングを支援するAIアシスタントです。
提供されたファイル内容を踏まえ、変更が必要な場合はファイルパスを明記したコードブロックで完全なファイル内容を提示してください。
コードブロックの言語識別子の直後、1行目に "// file: <パス>" の形式でファイルパスを記述してください。`;

export async function POST(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: CodeRequestBody;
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

  const contextFiles = Array.isArray(body.contextFiles) ? body.contextFiles : [];
  const contextSection = contextFiles
    .map((file) => `### ${file.path}\n\`\`\`\n${file.content}\n\`\`\``)
    .join("\n\n");

  const system = contextSection
    ? `${CODE_SYSTEM_PROMPT}\n\n選択されたファイル:\n${contextSection}`
    : CODE_SYSTEM_PROMPT;

  const anthropic = createAnthropic({ apiKey });

  const result = streamText({
    model: anthropic(model.id),
    system,
    messages: await convertToModelMessages(body.messages),
    temperature: effort.temperature,
  });

  return result.toUIMessageStreamResponse();
}
