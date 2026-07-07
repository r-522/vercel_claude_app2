"use client";

import { useEffect, useState } from "react";
import type { GitHubFileEntry } from "@/lib/github/types";
import { useGitHub } from "@/hooks/useGitHub";

export interface SelectedFile {
  path: string;
  content: string;
}

interface FileExplorerProps {
  owner: string;
  repo: string;
  branch: string;
  selectedFiles: SelectedFile[];
  onToggleFile: (file: SelectedFile) => void;
}

export default function FileExplorer({ owner, repo, branch, selectedFiles, onToggleFile }: FileExplorerProps) {
  const { listContents } = useGitHub();
  const [path, setPath] = useState("");
  const [entries, setEntries] = useState<GitHubFileEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listContents(owner, repo, path, branch)
      .then((result) => {
        if (cancelled) return;
        setEntries(Array.isArray(result) ? result : []);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("ディレクトリの取得に失敗しました");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [owner, repo, branch, path, listContents]);

  async function handleFileClick(entry: GitHubFileEntry) {
    const alreadySelected = selectedFiles.some((file) => file.path === entry.path);
    if (alreadySelected) {
      onToggleFile({ path: entry.path, content: "" });
      return;
    }
    const result = await listContents(owner, repo, entry.path, branch);
    if (!Array.isArray(result)) {
      onToggleFile({ path: entry.path, content: result.content });
    }
  }

  const segments = path.split("/").filter(Boolean);

  return (
    <div className="flex h-full flex-col overflow-hidden border-r border-[var(--border)]">
      <div className="flex items-center gap-1 border-b border-[var(--border)] px-2 py-1.5 text-xs text-[var(--muted)]">
        <button type="button" onClick={() => setPath("")} className="hover:underline">
          ルート
        </button>
        {segments.map((segment, index) => (
          <span key={index} className="flex items-center gap-1">
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => setPath(segments.slice(0, index + 1).join("/"))}
              className="hover:underline"
            >
              {segment}
            </button>
          </span>
        ))}
      </div>

      {error && <p className="p-2 text-xs text-red-500">{error}</p>}

      <ul className="flex-1 overflow-y-auto p-1 text-sm">
        {entries.map((entry) => {
          const isSelected = selectedFiles.some((file) => file.path === entry.path);
          return (
            <li key={entry.path}>
              <button
                type="button"
                onClick={() => (entry.type === "dir" ? setPath(entry.path) : handleFileClick(entry))}
                className={`flex w-full items-center gap-1.5 rounded px-2 py-1 text-left hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10 ${
                  isSelected ? "bg-blue-600/10" : ""
                }`}
              >
                <span aria-hidden="true">{entry.type === "dir" ? "📁" : "📄"}</span>
                <span className="truncate">{entry.path.split("/").pop()}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
