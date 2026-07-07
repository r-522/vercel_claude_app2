"use client";

import { useState } from "react";
import TaskForm from "@/components/tasks/TaskForm";
import type { EffortId, ModelId } from "@/lib/constants";
import type { TaskDefinition } from "@/lib/tasks/types";

interface TaskFormValues {
  name: string;
  prompt: string;
  modelId: ModelId;
  effortId: EffortId;
  webSearch: boolean;
  schedule: string;
  enabled: boolean;
}

interface TaskListProps {
  tasks: TaskDefinition[];
  onUpdate: (id: string, values: TaskFormValues) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRun: (id: string) => Promise<void>;
  runningTaskId: string | null;
}

export default function TaskList({ tasks, onUpdate, onDelete, onRun, runningTaskId }: TaskListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (tasks.length === 0) {
    return <p className="text-sm text-[var(--muted)]">タスクがまだありません。</p>;
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <li key={task.id} className="rounded-lg border border-[var(--border)] p-3">
          {editingId === task.id ? (
            <TaskForm
              initialTask={task}
              onSubmit={async (values) => {
                await onUpdate(task.id, values);
                setEditingId(null);
              }}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-medium">{task.name}</h3>
                <span className={`text-xs ${task.enabled ? "text-green-600 dark:text-green-400" : "text-[var(--muted)]"}`}>
                  {task.enabled ? "有効" : "無効"}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">{task.prompt}</p>
              {task.schedule && <p className="mt-1 font-mono text-xs text-[var(--muted)]">{task.schedule}</p>}

              <div className="mt-2 flex gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => onRun(task.id)}
                  disabled={runningTaskId === task.id}
                  className="rounded border border-[var(--border)] px-3 py-1 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-white/10"
                >
                  {runningTaskId === task.id ? "実行中..." : "今すぐ実行"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(task.id)}
                  className="rounded border border-[var(--border)] px-3 py-1 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
                >
                  編集
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="rounded border border-[var(--border)] px-3 py-1 text-red-500 hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  削除
                </button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
