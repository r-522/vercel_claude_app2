"use client";

import { useEffect, useState } from "react";
import TaskForm from "@/components/tasks/TaskForm";
import TaskList from "@/components/tasks/TaskList";
import TaskResultsViewer from "@/components/tasks/TaskResultsViewer";
import TaskSetup from "@/components/tasks/TaskSetup";
import type { EffortId, ModelId } from "@/lib/constants";
import type { TaskDefinition, TaskRunResult, TasksConfig } from "@/lib/tasks/types";

interface TaskFormValues {
  name: string;
  prompt: string;
  modelId: ModelId;
  effortId: EffortId;
  webSearch: boolean;
  schedule: string;
  enabled: boolean;
}

export default function TasksInterface() {
  const [config, setConfig] = useState<TasksConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [tasks, setTasks] = useState<TaskDefinition[]>([]);
  const [showNewForm, setShowNewForm] = useState(false);
  const [runningTaskId, setRunningTaskId] = useState<string | null>(null);
  const [results, setResults] = useState<TaskRunResult[]>([]);

  useEffect(() => {
    fetch("/api/tasks/config")
      .then((response) => response.json())
      .then((data) => setConfig(data.config))
      .finally(() => setLoadingConfig(false));
  }, []);

  async function loadTasks() {
    const response = await fetch("/api/tasks");
    const data = await response.json();
    setTasks(data.tasks ?? []);
  }

  useEffect(() => {
    if (!config) {
      return;
    }
    fetch("/api/tasks")
      .then((response) => response.json())
      .then((data) => setTasks(data.tasks ?? []));
  }, [config]);

  async function handleCreate(values: TaskFormValues) {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      throw new Error("failed");
    }
    setShowNewForm(false);
    await loadTasks();
  }

  async function handleUpdate(id: string, values: TaskFormValues) {
    const response = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      throw new Error("failed");
    }
    await loadTasks();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    await loadTasks();
  }

  async function handleRun(id: string) {
    setRunningTaskId(id);
    try {
      const response = await fetch(`/api/tasks/run/${id}`, { method: "POST" });
      const data = await response.json();
      if (data.result) {
        setResults((prev) => [data.result, ...prev]);
      }
    } finally {
      setRunningTaskId(null);
    }
  }

  if (loadingConfig) {
    return <div className="flex h-full items-center justify-center text-[var(--muted)]">読み込み中...</div>;
  }

  if (!config) {
    return <TaskSetup initialConfig={config} onSaved={setConfig} />;
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">タスク自動実行</h2>
        <button
          type="button"
          onClick={() => setShowNewForm((prev) => !prev)}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {showNewForm ? "閉じる" : "新規タスク"}
        </button>
      </div>

      {showNewForm && (
        <div className="mb-4">
          <TaskForm onSubmit={handleCreate} onCancel={() => setShowNewForm(false)} />
        </div>
      )}

      <TaskList
        tasks={tasks}
        onUpdate={handleUpdate}
        onDelete={handleDelete}
        onRun={handleRun}
        runningTaskId={runningTaskId}
      />

      <div className="mt-6">
        <h3 className="mb-2 text-sm font-semibold text-[var(--muted)]">実行結果</h3>
        <TaskResultsViewer results={results} />
      </div>
    </div>
  );
}
