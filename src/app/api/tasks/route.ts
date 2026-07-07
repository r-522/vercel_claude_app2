import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { DEFAULT_EFFORT_ID, DEFAULT_MODEL_ID, isAllowedEffortId, isAllowedModelId } from "@/lib/constants";
import { getGitHubTokenFromRequest } from "@/lib/github/token";
import { generateTaskId, getTasksConfigFromRequest, readTasksFile, upsertTask, writeTasksFile } from "@/lib/tasks/utils";
import type { TaskDefinition } from "@/lib/tasks/types";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = getGitHubTokenFromRequest(request);
  const config = getTasksConfigFromRequest(request);
  if (!token || !config) {
    return NextResponse.json({ tasks: [] });
  }

  try {
    const tasksFile = await readTasksFile(token, config.owner, config.repo, config.branch);
    return NextResponse.json({ tasks: tasksFile.tasks });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

interface CreateTaskBody {
  name?: unknown;
  prompt?: unknown;
  modelId?: unknown;
  effortId?: unknown;
  webSearch?: unknown;
  schedule?: unknown;
  enabled?: unknown;
}

export async function POST(request: Request) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = getGitHubTokenFromRequest(request);
  const config = getTasksConfigFromRequest(request);
  if (!token || !config) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: CreateTaskBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  if (typeof body.name !== "string" || typeof body.prompt !== "string" || !body.name || !body.prompt) {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  const now = new Date().toISOString();
  const task: TaskDefinition = {
    id: generateTaskId(),
    name: body.name,
    prompt: body.prompt,
    modelId: isAllowedModelId(body.modelId) ? body.modelId : DEFAULT_MODEL_ID,
    effortId: isAllowedEffortId(body.effortId) ? body.effortId : DEFAULT_EFFORT_ID,
    webSearch: Boolean(body.webSearch),
    schedule: typeof body.schedule === "string" && body.schedule ? body.schedule : null,
    enabled: body.enabled !== false,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const tasksFile = await readTasksFile(token, config.owner, config.repo, config.branch);
    const updated = upsertTask(tasksFile, task);
    await writeTasksFile(token, config.owner, config.repo, config.branch, updated);
    return NextResponse.json({ task });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
