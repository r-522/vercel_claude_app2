"use client";

import { useCallback, useState } from "react";
import type { GitHubBranch, GitHubFileContent, GitHubFileEntry, GitHubRepo, PushChangesRequest } from "@/lib/github/types";

interface UseGitHubResult {
  connected: boolean;
  login: string | null;
  loading: boolean;
  refreshStatus: () => Promise<void>;
  disconnect: () => Promise<void>;
  listRepos: () => Promise<GitHubRepo[]>;
  listBranches: (owner: string, repo: string) => Promise<GitHubBranch[]>;
  listContents: (owner: string, repo: string, path: string, ref: string) => Promise<GitHubFileEntry[] | GitHubFileContent>;
  pushChanges: (request: PushChangesRequest) => Promise<{ branch: string; url: string }>;
}

export function useGitHub(): UseGitHubResult {
  const [connected, setConnected] = useState(false);
  const [login, setLogin] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshStatus = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/github/status");
      const data = await response.json();
      setConnected(Boolean(data.connected));
      setLogin(data.login ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await fetch("/api/github/disconnect", { method: "POST" });
    setConnected(false);
    setLogin(null);
  }, []);

  const listRepos = useCallback(async (): Promise<GitHubRepo[]> => {
    const response = await fetch("/api/github/repos");
    if (!response.ok) {
      throw new Error("リポジトリの取得に失敗しました");
    }
    const data = await response.json();
    return data.repos;
  }, []);

  const listBranches = useCallback(async (owner: string, repo: string): Promise<GitHubBranch[]> => {
    const response = await fetch(`/api/github/branches?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`);
    if (!response.ok) {
      throw new Error("ブランチの取得に失敗しました");
    }
    const data = await response.json();
    return data.branches;
  }, []);

  const listContents = useCallback(
    async (owner: string, repo: string, path: string, ref: string) => {
      const params = new URLSearchParams({ owner, repo, path, ref });
      const response = await fetch(`/api/github/contents?${params.toString()}`);
      if (!response.ok) {
        throw new Error("ファイル内容の取得に失敗しました");
      }
      const data = await response.json();
      return data.result;
    },
    [],
  );

  const pushChanges = useCallback(async (request: PushChangesRequest) => {
    const response = await fetch("/api/github/push", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    if (!response.ok) {
      throw new Error("プッシュに失敗しました");
    }
    return response.json();
  }, []);

  return { connected, login, loading, refreshStatus, disconnect, listRepos, listBranches, listContents, pushChanges };
}
