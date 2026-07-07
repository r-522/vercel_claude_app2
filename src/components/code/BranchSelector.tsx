"use client";

import type { GitHubBranch } from "@/lib/github/types";

interface BranchSelectorProps {
  branches: GitHubBranch[];
  selectedBranch: string | null;
  onSelect: (branch: string) => void;
}

export default function BranchSelector({ branches, selectedBranch, onSelect }: BranchSelectorProps) {
  return (
    <label className="flex items-center gap-1.5 text-sm">
      <span className="text-[var(--muted)]">ブランチ</span>
      <select
        value={selectedBranch ?? ""}
        onChange={(event) => onSelect(event.target.value)}
        className="rounded border border-[var(--border)] bg-transparent px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <option value="" disabled>
          選択してください
        </option>
        {branches.map((branch) => (
          <option key={branch.name} value={branch.name}>
            {branch.name}
          </option>
        ))}
      </select>
    </label>
  );
}
