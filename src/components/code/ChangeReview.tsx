"use client";

import type { FileChange } from "@/lib/github/types";

interface ChangeReviewProps {
  changes: FileChange[];
  selectedPaths: Set<string>;
  onTogglePath: (path: string) => void;
  onPushClick: () => void;
}

export default function ChangeReview({ changes, selectedPaths, onTogglePath, onPushClick }: ChangeReviewProps) {
  if (changes.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-[var(--border)] bg-[var(--surface)] p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold">検出された変更 ({changes.length}件)</h2>
        <button
          type="button"
          onClick={onPushClick}
          disabled={selectedPaths.size === 0}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          GitHubにプッシュ
        </button>
      </div>

      <ul className="max-h-56 space-y-2 overflow-y-auto text-sm">
        {changes.map((change) => (
          <li key={change.path} className="rounded border border-[var(--border)] p-2">
            <label className="flex items-center gap-2 font-mono text-xs">
              <input
                type="checkbox"
                checked={selectedPaths.has(change.path)}
                onChange={() => onTogglePath(change.path)}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
              {change.path}
            </label>
            <pre className="mt-1 max-h-32 overflow-auto rounded bg-black/5 p-2 text-xs dark:bg-white/10">
              {change.newContent}
            </pre>
          </li>
        ))}
      </ul>
    </div>
  );
}
