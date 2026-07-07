"use client";

import type { GitHubRepo } from "@/lib/github/types";

interface RepoSelectorProps {
  repos: GitHubRepo[];
  selectedRepo: GitHubRepo | null;
  onSelect: (repo: GitHubRepo) => void;
}

export default function RepoSelector({ repos, selectedRepo, onSelect }: RepoSelectorProps) {
  return (
    <label className="flex items-center gap-1.5 text-sm">
      <span className="text-[var(--muted)]">リポジトリ</span>
      <select
        value={selectedRepo?.fullName ?? ""}
        onChange={(event) => {
          const repo = repos.find((candidate) => candidate.fullName === event.target.value);
          if (repo) {
            onSelect(repo);
          }
        }}
        className="rounded border border-[var(--border)] bg-transparent px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <option value="" disabled>
          選択してください
        </option>
        {repos.map((repo) => (
          <option key={repo.id} value={repo.fullName}>
            {repo.fullName}
          </option>
        ))}
      </select>
    </label>
  );
}
