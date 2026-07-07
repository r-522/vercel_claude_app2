"use client";

import { useState } from "react";
import { DEFAULT_EFFORT_ID, DEFAULT_MODEL_ID, EFFORT_LEVELS, MODELS, type EffortId, type ModelId } from "@/lib/constants";
import type { TaskDefinition } from "@/lib/tasks/types";

interface TaskFormProps {
  initialTask?: TaskDefinition;
  onSubmit: (values: {
    name: string;
    prompt: string;
    modelId: ModelId;
    effortId: EffortId;
    webSearch: boolean;
    schedule: string;
    enabled: boolean;
  }) => Promise<void>;
  onCancel: () => void;
}

export default function TaskForm({ initialTask, onSubmit, onCancel }: TaskFormProps) {
  const [name, setName] = useState(initialTask?.name ?? "");
  const [prompt, setPrompt] = useState(initialTask?.prompt ?? "");
  const [modelId, setModelId] = useState<ModelId>(initialTask?.modelId ?? DEFAULT_MODEL_ID);
  const [effortId, setEffortId] = useState<EffortId>(initialTask?.effortId ?? DEFAULT_EFFORT_ID);
  const [webSearch, setWebSearch] = useState(initialTask?.webSearch ?? false);
  const [schedule, setSchedule] = useState(initialTask?.schedule ?? "");
  const [enabled, setEnabled] = useState(initialTask?.enabled ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!name.trim() || !prompt.trim()) {
      setError("タスク名とプロンプトを入力してください。");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ name: name.trim(), prompt: prompt.trim(), modelId, effortId, webSearch, schedule, enabled });
    } catch {
      setError("保存に失敗しました。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-[var(--border)] p-4">
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">タスク名</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">プロンプト</span>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={4}
          className="w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />
      </label>

      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-1.5 text-sm">
          <span className="text-[var(--muted)]">モデル</span>
          <select
            value={modelId}
            onChange={(event) => setModelId(event.target.value as ModelId)}
            className="rounded border border-[var(--border)] bg-transparent px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {MODELS.map((model) => (
              <option key={model.id} value={model.id}>
                {model.display}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-sm">
          <span className="text-[var(--muted)]">努力レベル</span>
          <select
            value={effortId}
            onChange={(event) => setEffortId(event.target.value as EffortId)}
            className="rounded border border-[var(--border)] bg-transparent px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {EFFORT_LEVELS.map((effort) => (
              <option key={effort.id} value={effort.id}>
                {effort.display}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            checked={webSearch}
            onChange={(event) => setWebSearch(event.target.checked)}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
          Web検索
        </label>

        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
          有効
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">スケジュール(cron形式・任意)</span>
        <input
          value={schedule}
          onChange={(event) => setSchedule(event.target.value)}
          placeholder="0 9 * * *"
          className="w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-4 py-2 text-sm hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
        >
          キャンセル
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "保存中..." : "保存"}
        </button>
      </div>
    </div>
  );
}
