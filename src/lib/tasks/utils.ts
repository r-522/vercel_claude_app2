import { listContents, putFile } from "@/lib/github/client";
import { TASKS_REPO_COOKIE_NAME } from "@/lib/constants";
import type { TaskDefinition, TaskRunResult, TasksConfig, TasksFile } from "@/lib/tasks/types";

export const TASKS_FILE_PATH = ".claude-tasks/tasks.json";
export const TASKS_STATE_FILE_PATH = ".claude-tasks/state.json";

export function buildTasksConfigCookieOptions() {
  return {
    name: TASKS_REPO_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}

export function getTasksConfigFromRequest(request: Request): TasksConfig | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) {
    return null;
  }
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawKey, ...rawValue] = part.trim().split("=");
    if (rawKey === TASKS_REPO_COOKIE_NAME) {
      try {
        return JSON.parse(decodeURIComponent(rawValue.join("="))) as TasksConfig;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function generateTaskId(): string {
  return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getJstTimestamp(): string {
  const formatter = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date());
  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${lookup.year}-${lookup.month}-${lookup.day}T${lookup.hour}:${lookup.minute}:${lookup.second}+09:00`;
}

export async function readTasksFile(
  token: string,
  owner: string,
  repo: string,
  branch: string,
): Promise<TasksFile> {
  try {
    const result = await listContents(token, owner, repo, TASKS_FILE_PATH, branch);
    if (Array.isArray(result)) {
      return { tasks: [] };
    }
    const parsed = JSON.parse(result.content) as TasksFile;
    return { tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [] };
  } catch {
    return { tasks: [] };
  }
}

export async function writeTasksFile(
  token: string,
  owner: string,
  repo: string,
  branch: string,
  tasksFile: TasksFile,
): Promise<void> {
  await putFile(
    token,
    owner,
    repo,
    TASKS_FILE_PATH,
    branch,
    JSON.stringify(tasksFile, null, 2),
    "chore: update tasks.json",
  );
}

export function upsertTask(tasksFile: TasksFile, task: TaskDefinition): TasksFile {
  const existingIndex = tasksFile.tasks.findIndex((existing) => existing.id === task.id);
  if (existingIndex === -1) {
    return { tasks: [...tasksFile.tasks, task] };
  }
  const updated = [...tasksFile.tasks];
  updated[existingIndex] = task;
  return { tasks: updated };
}

export function removeTask(tasksFile: TasksFile, taskId: string): TasksFile {
  return { tasks: tasksFile.tasks.filter((task) => task.id !== taskId) };
}

export async function readStateFile(
  token: string,
  owner: string,
  repo: string,
  branch: string,
): Promise<TaskRunResult[]> {
  try {
    const result = await listContents(token, owner, repo, TASKS_STATE_FILE_PATH, branch);
    if (Array.isArray(result)) {
      return [];
    }
    const parsed = JSON.parse(result.content) as { results?: TaskRunResult[] };
    return Array.isArray(parsed.results) ? parsed.results : [];
  } catch {
    return [];
  }
}

export async function appendStateResult(
  token: string,
  owner: string,
  repo: string,
  branch: string,
  result: TaskRunResult,
): Promise<void> {
  const existing = await readStateFile(token, owner, repo, branch);
  const updated = [result, ...existing].slice(0, 100);
  await putFile(
    token,
    owner,
    repo,
    TASKS_STATE_FILE_PATH,
    branch,
    JSON.stringify({ results: updated }, null, 2),
    "chore: update task run state",
  );
}
