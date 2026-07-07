import { NextResponse } from "next/server";
import { executeTask } from "@/lib/tasks/executor";
import { readTasksFile } from "@/lib/tasks/utils";

export const runtime = "nodejs";

function isAuthorizedCronRequest(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return false;
  }
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${cronSecret}`;
}

export async function POST(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const githubPat = process.env.GITHUB_PAT;
  const tasksRepo = process.env.TASKS_REPO;
  const tasksBranch = process.env.TASKS_BRANCH;

  if (!githubPat || !tasksRepo || !tasksBranch) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }

  const [owner, repo] = tasksRepo.split("/");
  if (!owner || !repo) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }

  try {
    const tasksFile = await readTasksFile(githubPat, owner, repo, tasksBranch);
    const enabledTasks = tasksFile.tasks.filter((task) => task.enabled);

    const results = [];
    for (const task of enabledTasks) {
      const result = await executeTask(githubPat, owner, repo, tasksBranch, task);
      results.push(result);
    }

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
