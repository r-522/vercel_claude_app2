"use client";

import { useState } from "react";
import type { TasksConfig } from "@/lib/tasks/types";

interface TaskSetupProps {
  initialConfig: TasksConfig | null;
  onSaved: (config: TasksConfig) => void;
}

export default function TaskSetup({ initialConfig, onSaved }: TaskSetupProps) {
  const [owner, setOwner] = useState(initialConfig?.owner ?? "");
  const [repo, setRepo] = useState(initialConfig?.repo ?? "");
  const [branch, setBranch] = useState(initialConfig?.branch ?? "main");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!owner.trim() || !repo.trim() || !branch.trim()) {
      setError("すべての項目を入力してください。");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const config: TasksConfig = { owner: owner.trim(), repo: repo.trim(), branch: branch.trim() };
      const response = await fetch("/api/tasks/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (!response.ok) {
        throw new Error("failed");
      }
      onSaved(config);
    } catch {
      setError("設定の保存に失敗しました。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-md p-6">
      <h2 className="mb-4 text-lg font-semibold">タスクリポジトリの設定</h2>
      <div className="space-y-3">
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">オーナー</span>
          <input
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
            className="w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">リポジトリ名</span>
          <input
            value={repo}
            onChange={(event) => setRepo(event.target.value)}
            className="w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">ブランチ</span>
          <input
            value={branch}
            onChange={(event) => setBranch(event.target.value)}
            className="w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "保存中..." : "保存"}
        </button>
      </div>
    </div>
  );
}
