import { NextResponse } from "next/server";
import { verifyAuthCookie } from "@/lib/auth/cookies";
import { getGitHubTokenFromRequest } from "@/lib/github/token";
import { executeTask } from "@/lib/tasks/executor";
import { getTasksConfigFromRequest, readTasksFile } from "@/lib/tasks/utils";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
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
    const task = tasksFile.tasks.find((candidate) => candidate.id === id);
    if (!task) {
      return NextResponse.json({ error: "Bad Request" }, { status: 400 });
    }

    const result = await executeTask(token, config.owner, config.repo, config.branch, task);
    return NextResponse.json({ result });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
