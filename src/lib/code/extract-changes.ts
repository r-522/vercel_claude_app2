export interface ExtractedChange {
  path: string;
  content: string;
}

const FILE_BLOCK_PATTERN = /```[a-zA-Z0-9]*\s*\n\/\/ file: (.+)\n([\s\S]*?)```/g;

export function extractFileChanges(markdown: string): ExtractedChange[] {
  const changes: ExtractedChange[] = [];
  for (const match of markdown.matchAll(FILE_BLOCK_PATTERN)) {
    const path = match[1]?.trim();
    const content = match[2]?.replace(/\n$/, "");
    if (path && content !== undefined) {
      changes.push({ path, content });
    }
  }
  return changes;
}
