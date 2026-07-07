"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef } from "react";
import InputArea from "@/components/chat/InputArea";
import MessageList from "@/components/chat/MessageList";
import { DEFAULT_EFFORT_ID, DEFAULT_MODEL_ID, type EffortId, type ModelId } from "@/lib/constants";
import type { SelectedFile } from "@/components/code/FileExplorer";
import type { ImageAttachment } from "@/hooks/useImageAttachments";

interface CodeChatProps {
  selectedFiles: SelectedFile[];
  modelId?: ModelId;
  effortId?: EffortId;
  onAssistantMessage: (message: UIMessage) => void;
}

export default function CodeChat({
  selectedFiles,
  modelId = DEFAULT_MODEL_ID,
  effortId = DEFAULT_EFFORT_ID,
  onAssistantMessage,
}: CodeChatProps) {
  const selectedFilesRef = useRef(selectedFiles);
  const modelIdRef = useRef(modelId);
  const effortIdRef = useRef(effortId);

  // Refs are updated in an effect (not during render) so the AI SDK transport
  // callback below always reads the latest settings without recreating the transport.
  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
    modelIdRef.current = modelId;
    effortIdRef.current = effortId;
  });

  // Transport must be created exactly once; recreating it resets useChat's internal
  // state and drops chat history. Dynamic values are read only when
  // prepareSendMessagesRequest actually fires (on send), never during render; the
  // react-hooks/refs rule can't prove that for a closure handed to a third-party
  // constructor, so it is disabled for this single, intentional escape hatch.
  const transport = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs
      new DefaultChatTransport({
        api: "/api/code",
        prepareSendMessagesRequest: ({ messages }) => ({
          body: {
            messages,
            modelId: modelIdRef.current,
            effortId: effortIdRef.current,
            contextFiles: selectedFilesRef.current,
          },
        }),
      }),
    [],
  );

  const { messages, sendMessage, status } = useChat({
    transport,
    onFinish: ({ message }) => onAssistantMessage(message),
  });

  function handleSend(text: string, attachments: ImageAttachment[]) {
    const dataTransfer = new DataTransfer();
    for (const attachment of attachments) {
      dataTransfer.items.add(attachment.file);
    }
    sendMessage({ text, files: dataTransfer.files });
  }

  return (
    <div className="flex h-full flex-col">
      <MessageList messages={messages} isStreaming={status === "streaming" || status === "submitted"} />
      <InputArea onSend={handleSend} disabled={status === "streaming" || status === "submitted"} />
    </div>
  );
}
