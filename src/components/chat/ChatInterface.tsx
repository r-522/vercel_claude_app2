"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import InputArea from "@/components/chat/InputArea";
import MessageList from "@/components/chat/MessageList";
import ModelSettings from "@/components/chat/ModelSettings";
import {
  DEFAULT_EFFORT_ID,
  DEFAULT_MODEL_ID,
  getModelById,
  type EffortId,
  type ModelId,
} from "@/lib/constants";
import type { ImageAttachment } from "@/hooks/useImageAttachments";

export default function ChatInterface() {
  const [modelId, setModelId] = useState<ModelId>(DEFAULT_MODEL_ID);
  const [effortId, setEffortId] = useState<EffortId>(DEFAULT_EFFORT_ID);
  const [thinkingEnabled, setThinkingEnabled] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);

  const thinkingSupported = getModelById(modelId).supportsThinking;
  const effectiveThinkingEnabled = thinkingEnabled && thinkingSupported;

  const modelIdRef = useRef(modelId);
  const effortIdRef = useRef(effortId);
  const thinkingEnabledRef = useRef(effectiveThinkingEnabled);
  const webSearchEnabledRef = useRef(webSearchEnabled);

  // Refs are updated in an effect (not during render) so the AI SDK transport
  // callback below always reads the latest settings without recreating the transport.
  useEffect(() => {
    modelIdRef.current = modelId;
    effortIdRef.current = effortId;
    thinkingEnabledRef.current = effectiveThinkingEnabled;
    webSearchEnabledRef.current = webSearchEnabled;
  });

  // Transport must be created exactly once; recreating it resets useChat's internal
  // state and drops chat history. Dynamic settings flow in via refs read only when
  // prepareSendMessagesRequest actually fires (on send), never during render; the
  // react-hooks/refs rule can't prove that for a closure handed to a third-party
  // constructor, so it is disabled for this single, intentional escape hatch.
  const transport = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages }) => ({
          body: {
            messages,
            modelId: modelIdRef.current,
            effortId: effortIdRef.current,
            thinkingEnabled: thinkingEnabledRef.current,
            webSearchEnabled: webSearchEnabledRef.current,
          },
        }),
      }),
    [],
  );

  const { messages, sendMessage, status } = useChat({ transport });

  function handleSend(text: string, attachments: ImageAttachment[]) {
    const dataTransfer = new DataTransfer();
    for (const attachment of attachments) {
      dataTransfer.items.add(attachment.file);
    }
    sendMessage({ text, files: dataTransfer.files });
  }

  return (
    <div className="flex h-full flex-col">
      <ModelSettings
        modelId={modelId}
        onModelChange={setModelId}
        effortId={effortId}
        onEffortChange={setEffortId}
        thinkingEnabled={effectiveThinkingEnabled}
        onThinkingChange={setThinkingEnabled}
        webSearchEnabled={webSearchEnabled}
        onWebSearchChange={setWebSearchEnabled}
        thinkingSupported={thinkingSupported}
      />
      <MessageList messages={messages} isStreaming={status === "streaming" || status === "submitted"} />
      <InputArea onSend={handleSend} disabled={status === "streaming" || status === "submitted"} />
    </div>
  );
}
