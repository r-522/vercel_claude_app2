"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isAllowedImageType, MAX_IMAGE_SIZE_BYTES } from "@/lib/constants";

export interface ImageAttachment {
  id: string;
  file: File;
  previewUrl: string;
  mediaType: string;
}

export interface UseImageAttachmentsResult {
  attachments: ImageAttachment[];
  addFiles: (files: FileList | File[]) => string | null;
  removeAttachment: (id: string) => void;
  clearAttachments: () => void;
}

export function useImageAttachments(): UseImageAttachmentsResult {
  const [attachments, setAttachments] = useState<ImageAttachment[]>([]);
  const attachmentsRef = useRef<ImageAttachment[]>([]);

  useEffect(() => {
    attachmentsRef.current = attachments;
  });

  useEffect(() => {
    return () => {
      for (const attachment of attachmentsRef.current) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
    };
  }, []);

  const addFiles = useCallback((files: FileList | File[]): string | null => {
    const fileArray = Array.from(files);

    for (const file of fileArray) {
      if (!isAllowedImageType(file.type)) {
        return "対応していない画像形式です(JPEG, PNG, GIF, WEBPのみ)。";
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return "画像サイズが大きすぎます(最大5MB)。";
      }
    }

    const newAttachments: ImageAttachment[] = fileArray.map((file) => ({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      mediaType: file.type,
    }));

    setAttachments((prev) => [...prev, ...newAttachments]);
    return null;
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const target = prev.find((attachment) => attachment.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((attachment) => attachment.id !== id);
    });
  }, []);

  const clearAttachments = useCallback(() => {
    setAttachments((prev) => {
      for (const attachment of prev) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
      return [];
    });
  }, []);

  return { attachments, addFiles, removeAttachment, clearAttachments };
}
