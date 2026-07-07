import type { UIMessage } from "ai";
import Image from "next/image";
import MarkdownRenderer from "@/components/chat/MarkdownRenderer";

interface MessageItemProps {
  message: UIMessage;
}

export default function MessageItem({ message }: MessageItemProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
          isUser ? "bg-blue-600 text-white" : "bg-[var(--surface)] text-[var(--foreground)]"
        }`}
      >
        {message.parts.map((part, index) => {
          const key = `${message.id}_${index}`;

          if (part.type === "text") {
            return isUser ? (
              <p key={key} className="whitespace-pre-wrap text-sm">
                {part.text}
              </p>
            ) : (
              <MarkdownRenderer key={key} content={part.text} />
            );
          }

          if (part.type === "reasoning") {
            return (
              <details key={key} className="mb-2 rounded bg-black/5 p-2 text-xs text-[var(--muted)] dark:bg-white/10">
                <summary className="cursor-pointer">思考過程</summary>
                <p className="mt-1 whitespace-pre-wrap">{part.text}</p>
              </details>
            );
          }

          if (part.type === "file" && part.mediaType?.startsWith("image/")) {
            return (
              <Image
                key={key}
                src={part.url}
                alt="添付画像"
                width={240}
                height={240}
                unoptimized
                className="mt-2 max-h-60 w-auto rounded-lg object-contain"
              />
            );
          }

          if (part.type === "source-url") {
            return (
              <a
                key={key}
                href={part.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block text-xs text-blue-400 underline"
              >
                出典: {part.title ?? part.url}
              </a>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}
