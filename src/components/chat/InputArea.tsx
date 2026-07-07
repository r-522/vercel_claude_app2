"use client";

import Image from "next/image";
import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { ACCEPT_IMAGE_TYPES } from "@/lib/constants";
import { useImageAttachments, type ImageAttachment } from "@/hooks/useImageAttachments";

const ACCEPT_ATTRIBUTE = ACCEPT_IMAGE_TYPES.join(",");

interface InputAreaProps {
  onSend: (text: string, attachments: ImageAttachment[]) => void;
  disabled: boolean;
}

export default function InputArea({ onSend, disabled }: InputAreaProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { attachments, addFiles, removeAttachment, clearAttachments } = useImageAttachments();

  function handleFiles(files: FileList | File[]) {
    const message = addFiles(files);
    setError(message);
  }

  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const items = Array.from(event.clipboardData.items).filter((item) => item.kind === "file");
    if (items.length === 0) {
      return;
    }
    const files = items.map((item) => item.getAsFile()).filter((file): file is File => file !== null);
    if (files.length > 0) {
      handleFiles(files);
    }
  }

  function handleSend() {
    if (disabled) {
      return;
    }
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) {
      return;
    }
    onSend(trimmed, attachments);
    setText("");
    clearAttachments();
    setError(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="border-t border-[var(--border)] bg-[var(--background)] p-3">
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((attachment) => (
            <div key={attachment.id} className="relative">
              <Image
                src={attachment.previewUrl}
                alt="添付画像プレビュー"
                width={64}
                height={64}
                unoptimized
                className="h-16 w-16 rounded object-cover"
              />
              <button
                type="button"
                onClick={() => removeAttachment(attachment.id)}
                aria-label="添付画像を削除"
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="mb-2 text-xs text-red-500">
          {error}
        </p>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          multiple
          hidden
          onChange={(event) => {
            if (event.target.files) {
              handleFiles(event.target.files);
            }
            event.target.value = "";
          }}
        />
        <button
          type="button"
          aria-label="画像を添付"
          onClick={() => fileInputRef.current?.click()}
          className="rounded p-2 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" aria-hidden="true">
            <path
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
            />
          </svg>
        </button>

        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          placeholder="メッセージを入力(Shift+Enterで改行)"
          rows={1}
          className="max-h-40 flex-1 resize-none rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        />

        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || (!text.trim() && attachments.length === 0)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          送信
        </button>
      </div>
    </div>
  );
}
