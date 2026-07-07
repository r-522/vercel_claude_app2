"use client";

interface GitHubConnectProps {
  connected: boolean;
  login: string | null;
  onDisconnect: () => void;
}

export default function GitHubConnect({ connected, login, onDisconnect }: GitHubConnectProps) {
  if (connected) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span className="text-[var(--muted)]">GitHub連携中: {login}</span>
        <button
          type="button"
          onClick={onDisconnect}
          className="rounded border border-[var(--border)] px-3 py-1 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
        >
          連携解除
        </button>
      </div>
    );
  }

  return (
    <a
      href="/api/github/auth"
      className="inline-block rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      GitHubと連携する
    </a>
  );
}
