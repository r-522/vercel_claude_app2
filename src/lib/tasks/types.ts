import type { EffortId, ModelId } from "@/lib/constants";

export interface TaskDefinition {
  id: string;
  name: string;
  prompt: string;
  modelId: ModelId;
  effortId: EffortId;
  webSearch: boolean;
  schedule: string | null;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TasksFile {
  tasks: TaskDefinition[];
}

export interface TaskRunResult {
  taskId: string;
  taskName: string;
  startedAt: string;
  finishedAt: string;
  success: boolean;
  output: string;
  error?: string;
}

export interface TasksConfig {
  owner: string;
  repo: string;
  branch: string;
}
