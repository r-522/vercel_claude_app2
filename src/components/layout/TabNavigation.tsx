"use client";

export type TabId = "chat" | "code" | "tasks";

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onLogout: () => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "chat", label: "チャット" },
  { id: "code", label: "コード" },
  { id: "tasks", label: "タスク" },
];

export default function TabNavigation({ activeTab, onTabChange, onLogout }: TabNavigationProps) {
  return (
    <nav className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--background)] px-4 py-2">
      <div role="tablist" aria-label="モード切り替え" className="flex gap-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              activeTab === tab.id
                ? "bg-blue-600 text-white"
                : "text-[var(--muted)] hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="rounded-lg px-3 py-1.5 text-sm text-[var(--muted)] hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
      >
        ログアウト
      </button>
    </nav>
  );
}
