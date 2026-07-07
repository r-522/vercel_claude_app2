"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ChatInterface from "@/components/chat/ChatInterface";
import CodeInterface from "@/components/code/CodeInterface";
import TabNavigation, { type TabId } from "@/components/layout/TabNavigation";
import TasksInterface from "@/components/tasks/TasksInterface";

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("chat");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth");
    router.refresh();
  }

  return (
    <div className="flex h-screen flex-col">
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout} />
      <div className="flex-1 overflow-hidden">
        {activeTab === "chat" && <ChatInterface />}
        {activeTab === "code" && <CodeInterface />}
        {activeTab === "tasks" && <TasksInterface />}
      </div>
    </div>
  );
}
