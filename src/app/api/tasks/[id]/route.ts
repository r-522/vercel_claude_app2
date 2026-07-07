import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { isAllowedEffortId, isAllowedModelId } from "@/lib/constants";
import { getGitHubTokenFromRequest } from "@/lib/github/token";
import { getTasksConfigFromRequest, readTasksFile, removeTask, upsertTask, writeTasksFile } from "@/lib/tasks/utils";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface UpdateTaskBody {
  name?: unknown;
  prompt?: unknown;
  modelId?: unknown;
  effortId?: unknown;
  webSearch?: unknown;
  schedule?: unknown;
  enabled?: unknown;
}

export async function PUT(request: Request, context: RouteContext) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = getGitHubTokenFromRequest(request);
  const config = getTasksConfigFromRequest(request);
  if (!token || !config) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: UpdateTaskBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad Request" }, { status: 400 });
  }

  try {
    const tasksFile = await readTasksFile(token, config.owner, config.repo, config.branch);
    const existing = tasksFile.tasks.find((task) => task.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Bad Request" }, { status: 400 });
    }

    const updatedTask = {
      ...existing,
      name: typeof body.name === "string" && body.name ? body.name : existing.name,
      prompt: typeof body.prompt === "string" && body.prompt ? body.prompt : existing.prompt,
      modelId: isAllowedModelId(body.modelId) ? body.modelId : existing.modelId,
      effortId: isAllowedEffortId(body.effortId) ? body.effortId : existing.effortId,
      webSearch: typeof body.webSearch === "boolean" ? body.webSearch : existing.webSearch,
      schedule: typeof body.schedule === "string" ? body.schedule || null : existing.schedule,
      enabled: typeof body.enabled === "boolean" ? body.enabled : existing.enabled,
      updatedAt: new Date().toISOString(),
    };

    const updated = upsertTask(tasksFile, updatedTask);
    await writeTasksFile(token, config.owner, config.repo, config.branch, updated);
    return NextResponse.json({ task: updatedTask });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const authenticated = await verifyAuthCookie(request);
  if (!authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = getGitHubTokenFromRequest(request);
  const config = getTasksConfigFromRequest(request);
  if (!token || !config) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const tasksFile = await readTasksFile(token, config.owner, config.repo, config.branch);
    const updated = removeTask(tasksFile, id);
    await writeTasksFile(token, config.owner, config.repo, config.branch, updated);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
