import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";
import { getEffortById, getModelById } from "@/lib/constants";
import { appendStateResult, getJstTimestamp } from "@/lib/tasks/utils";
import type { TaskDefinition, TaskRunResult } from "@/lib/tasks/types";

export async function executeTask(
  githubToken: string,
  owner: string,
  repo: string,
  branch: string,
  task: TaskDefinition,
): Promise<TaskRunResult> {
  const startedAt = new Date().toISOString();
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    const result: TaskRunResult = {
      taskId: task.id,
      taskName: task.name,
      startedAt,
      finishedAt: new Date().toISOString(),
      success: false,
      output: "",
      error: "ANTHROPIC_API_KEY is not configured",
    };
    await appendStateResult(githubToken, owner, repo, branch, result);
    return result;
  }

  const model = getModelById(task.modelId);
  const effort = getEffortById(task.effortId);
  const anthropic = createAnthropic({ apiKey });
  const jstNow = getJstTimestamp();
  const promptWithContext = `現在の日本時間: ${jstNow}\n\n${task.prompt}`;

  try {
    const { text } = await generateText({
      model: anthropic(model.id),
      prompt: promptWithContext,
      temperature: effort.temperature,
      tools: task.webSearch
        ? {
            web_search: anthropic.tools.webSearch_20250305({ maxUses: 5 }),
          }
        : undefined,
    });

    const result: TaskRunResult = {
      taskId: task.id,
      taskName: task.name,
      startedAt,
      finishedAt: new Date().toISOString(),
      success: true,
      output: text,
    };
    await appendStateResult(githubToken, owner, repo, branch, result);
    return result;
  } catch (error: unknown) {
    const result: TaskRunResult = {
      taskId: task.id,
      taskName: task.name,
      startedAt,
      finishedAt: new Date().toISOString(),
      success: false,
      output: "",
      error: error instanceof Error ? error.message : "unknown error",
    };
    await appendStateResult(githubToken, owner, repo, branch, result);
    return result;
  }
}
