"use client";

import { useState } from "react";

interface PushDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (newBranch: string, commitMessage: string) => Promise<void>;
}

export default function PushDialog({ open, onClose, onConfirm }: PushDialogProps) {
  const [newBranch, setNewBranch] = useState("");
  const [commitMessage, setCommitMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return null;
  }

  async function handleConfirm() {
    if (!newBranch.trim() || !commitMessage.trim()) {
      setError("ブランチ名とコミットメッセージを入力してください。");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm(newBranch.trim(), commitMessage.trim());
      onClose();
    } catch {
      setError("プッシュに失敗しました。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-[var(--background)] p-5 shadow-xl">
        <h2 className="mb-4 text-lg font-semibold">新しいブランチにプッシュ</h2>

        <label htmlFor="new-branch" className="mb-1 block text-sm text-[var(--muted)]">
          新規ブランチ名
        </label>
        <input
          id="new-branch"
          value={newBranch}
          onChange={(event) => setNewBranch(event.target.value)}
          className="mb-3 w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          placeholder="feature/claude-update"
        />

        <label htmlFor="commit-message" className="mb-1 block text-sm text-[var(--muted)]">
          コミットメッセージ
        </label>
        <textarea
          id="commit-message"
          value={commitMessage}
          onChange={(event) => setCommitMessage(event.target.value)}
          rows={3}
          className="mb-3 w-full rounded border border-[var(--border)] bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />

        {error && (
          <p role="alert" className="mb-3 text-sm text-red-500">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "プッシュ中..." : "プッシュする"}
          </button>
        </div>
      </div>
    </div>
  );
}
