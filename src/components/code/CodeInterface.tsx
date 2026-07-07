"use client";

import type { UIMessage } from "ai";
import { useEffect, useState } from "react";
import BranchSelector from "@/components/code/BranchSelector";
import ChangeReview from "@/components/code/ChangeReview";
import CodeChat from "@/components/code/CodeChat";
import FileExplorer, { type SelectedFile } from "@/components/code/FileExplorer";
import GitHubConnect from "@/components/code/GitHubConnect";
import PushDialog from "@/components/code/PushDialog";
import RepoSelector from "@/components/code/RepoSelector";
import { useGitHub } from "@/hooks/useGitHub";
import { extractFileChanges } from "@/lib/code/extract-changes";
import type { FileChange, GitHubBranch, GitHubRepo } from "@/lib/github/types";

export default function CodeInterface() {
  const { connected, login, loading, refreshStatus, disconnect, listRepos, listBranches, pushChanges } = useGitHub();
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [branches, setBranches] = useState<GitHubBranch[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [changes, setChanges] = useState<FileChange[]>([]);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [pushDialogOpen, setPushDialogOpen] = useState(false);
  const [pushResult, setPushResult] = useState<{ branch: string; url: string } | null>(null);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  useEffect(() => {
    if (!connected) {
      return;
    }
    listRepos()
      .then(setRepos)
      .catch(() => setRepos([]));
  }, [connected, listRepos]);

  useEffect(() => {
    if (!selectedRepo) {
      return;
    }
    const [owner, repo] = selectedRepo.fullName.split("/");
    listBranches(owner!, repo!)
      .then((result) => {
        setBranches(result);
        setSelectedBranch(selectedRepo.defaultBranch);
      })
      .catch(() => setBranches([]));
  }, [selectedRepo, listBranches]);

  function handleToggleFile(file: SelectedFile) {
    setSelectedFiles((prev) => {
      const exists = prev.some((existing) => existing.path === file.path);
      if (exists) {
        return prev.filter((existing) => existing.path !== file.path);
      }
      return [...prev, file];
    });
  }

  function handleAssistantMessage(message: UIMessage) {
    const text = message.parts
      .filter((part): part is { type: "text"; text: string } => part.type === "text")
      .map((part) => part.text)
      .join("\n");
    const extracted = extractFileChanges(text);
    if (extracted.length === 0) {
      return;
    }
    const newChanges: FileChange[] = extracted.map((change) => {
      const original = selectedFiles.find((file) => file.path === change.path);
      return {
        path: change.path,
        originalContent: original?.content ?? "",
        newContent: change.content,
      };
    });
    setChanges(newChanges);
    setSelectedPaths(new Set(newChanges.map((change) => change.path)));
  }

  function handleTogglePath(path: string) {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  }

  async function handlePushConfirm(newBranch: string, commitMessage: string) {
    if (!selectedRepo || !selectedBranch) {
      return;
    }
    const [owner, repo] = selectedRepo.fullName.split("/");
    const changesToPush = changes.filter((change) => selectedPaths.has(change.path));
    const result = await pushChanges({
      owner: owner!,
      repo: repo!,
      baseBranch: selectedBranch,
      newBranch,
      commitMessage,
      changes: changesToPush,
    });
    setPushResult(result);
    setChanges([]);
  }

  if (loading) {
    return <div className="flex h-full items-center justify-center text-[var(--muted)]">読み込み中...</div>;
  }

  if (!connected) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
        <p className="text-sm text-[var(--muted)]">コードモードを利用するにはGitHub連携が必要です。</p>
        <GitHubConnect connected={connected} login={login} onDisconnect={disconnect} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2">
        <GitHubConnect connected={connected} login={login} onDisconnect={disconnect} />
        <RepoSelector repos={repos} selectedRepo={selectedRepo} onSelect={setSelectedRepo} />
        {selectedRepo && (
          <BranchSelector branches={branches} selectedBranch={selectedBranch} onSelect={setSelectedBranch} />
        )}
      </div>

      {pushResult && (
        <p className="bg-green-600/10 px-4 py-2 text-sm text-green-700 dark:text-green-400">
          プッシュ完了:{" "}
          <a href={pushResult.url} target="_blank" rel="noopener noreferrer" className="underline">
            {pushResult.branch}
          </a>
        </p>
      )}

      {selectedRepo && selectedBranch ? (
        <div className="flex flex-1 overflow-hidden">
          <div className="w-64 shrink-0">
            {(() => {
              const [owner, repo] = selectedRepo.fullName.split("/");
              return (
                <FileExplorer
                  owner={owner!}
                  repo={repo!}
                  branch={selectedBranch}
                  selectedFiles={selectedFiles}
                  onToggleFile={handleToggleFile}
                />
              );
            })()}
          </div>
          <div className="flex flex-1 flex-col overflow-hidden">
            <CodeChat selectedFiles={selectedFiles} onAssistantMessage={handleAssistantMessage} />
            <ChangeReview
              changes={changes}
              selectedPaths={selectedPaths}
              onTogglePath={handleTogglePath}
              onPushClick={() => setPushDialogOpen(true)}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center text-sm text-[var(--muted)]">
          リポジトリとブランチを選択してください。
        </div>
      )}

      <PushDialog open={pushDialogOpen} onClose={() => setPushDialogOpen(false)} onConfirm={handlePushConfirm} />
    </div>
  );
}
