import type { UIMessage } from "ai";
import { useEffect, useRef } from "react";
import MessageItem from "@/components/chat/MessageItem";
import LoadingDots from "@/components/ui/LoadingDots";

interface MessageListProps {
  messages: UIMessage[];
  isStreaming: boolean;
}

export default function MessageList({ messages, isStreaming }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
      {isStreaming && (
        <div className="flex justify-start">
          <div className="rounded-2xl bg-[var(--surface)] px-4 py-2.5 text-[var(--muted)]">
            <LoadingDots />
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
