"use client";

import { EFFORT_LEVELS, MODELS, type EffortId, type ModelId } from "@/lib/constants";
import { useDarkMode } from "@/hooks/useDarkMode";

interface ModelSettingsProps {
  modelId: ModelId;
  onModelChange: (modelId: ModelId) => void;
  effortId: EffortId;
  onEffortChange: (effortId: EffortId) => void;
  thinkingEnabled: boolean;
  onThinkingChange: (enabled: boolean) => void;
  webSearchEnabled: boolean;
  onWebSearchChange: (enabled: boolean) => void;
  thinkingSupported: boolean;
}

export default function ModelSettings({
  modelId,
  onModelChange,
  effortId,
  onEffortChange,
  thinkingEnabled,
  onThinkingChange,
  webSearchEnabled,
  onWebSearchChange,
  thinkingSupported,
}: ModelSettingsProps) {
  const [isDark, toggleDarkMode] = useDarkMode();

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm">
      <label className="flex items-center gap-1.5">
        <span className="text-[var(--muted)]">モデル</span>
        <select
          value={modelId}
          onChange={(event) => onModelChange(event.target.value as ModelId)}
          className="rounded border border-[var(--border)] bg-transparent px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {MODELS.map((model) => (
            <option key={model.id} value={model.id}>
              {model.display}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-1.5">
        <span className="text-[var(--muted)]">努力レベル</span>
        <select
          value={effortId}
          onChange={(event) => onEffortChange(event.target.value as EffortId)}
          className="rounded border border-[var(--border)] bg-transparent px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {EFFORT_LEVELS.map((effort) => (
            <option key={effort.id} value={effort.id}>
              {effort.display}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        role="switch"
        aria-checked={thinkingEnabled}
        aria-label="拡張思考"
        disabled={!thinkingSupported}
        onClick={() => onThinkingChange(!thinkingEnabled)}
        className="flex items-center gap-1.5 rounded px-2 py-1 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <span
          className={`h-4 w-8 rounded-full transition ${thinkingEnabled ? "bg-blue-600" : "bg-gray-400"}`}
        >
          <span
            className={`block h-4 w-4 rounded-full bg-white transition ${thinkingEnabled ? "translate-x-4" : "translate-x-0"}`}
          />
        </span>
        拡張思考
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={webSearchEnabled}
        aria-label="Web検索"
        onClick={() => onWebSearchChange(!webSearchEnabled)}
        className="flex items-center gap-1.5 rounded px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <span className={`h-4 w-8 rounded-full transition ${webSearchEnabled ? "bg-blue-600" : "bg-gray-400"}`}>
          <span
            className={`block h-4 w-4 rounded-full bg-white transition ${webSearchEnabled ? "translate-x-4" : "translate-x-0"}`}
          />
        </span>
        Web検索
      </button>

      <button
        type="button"
        aria-label="ダークモード切り替え"
        onClick={toggleDarkMode}
        className="ml-auto rounded px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        {isDark ? "🌙" : "☀️"}
      </button>
    </div>
  );
}
