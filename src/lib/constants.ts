export const MODELS = [
  {
    id: "claude-opus-4-8",
    display: "Opus 4.8",
    family: "opus",
    supportsThinking: true,
  },
  {
    id: "claude-opus-4-6",
    display: "Opus 4.6",
    family: "opus",
    supportsThinking: true,
  },
  {
    id: "claude-sonnet-5",
    display: "Sonnet 5",
    family: "sonnet",
    supportsThinking: true,
  },
  {
    id: "claude-sonnet-4-6",
    display: "Sonnet 4.6",
    family: "sonnet",
    supportsThinking: true,
  },
  {
    id: "claude-haiku-4-5-20251001",
    display: "Haiku 4.5",
    family: "haiku",
    supportsThinking: false,
  },
] as const;

export type ModelId = (typeof MODELS)[number]["id"];

export const DEFAULT_MODEL_ID: ModelId = "claude-haiku-4-5-20251001";

export const ALLOWED_MODEL_IDS = MODELS.map((model) => model.id);

export const EFFORT_LEVELS = [
  {
    id: "low",
    display: "低",
    budgetTokens: 1024,
    temperature: 1.0,
  },
  {
    id: "medium",
    display: "中",
    budgetTokens: 3000,
    temperature: 0.85,
  },
  {
    id: "high",
    display: "高",
    budgetTokens: 6000,
    temperature: 0.7,
  },
  {
    id: "xhigh",
    display: "超高",
    budgetTokens: 12000,
    temperature: 0.4,
  },
  {
    id: "max",
    display: "最大",
    budgetTokens: 24000,
    temperature: 0.1,
  },
] as const;

export type EffortId = (typeof EFFORT_LEVELS)[number]["id"];

export const DEFAULT_EFFORT_ID: EffortId = "high";

export const ALLOWED_EFFORT_IDS = EFFORT_LEVELS.map((effort) => effort.id);

export function isAllowedModelId(value: unknown): value is ModelId {
  return typeof value === "string" && (ALLOWED_MODEL_IDS as string[]).includes(value);
}

export function isAllowedEffortId(value: unknown): value is EffortId {
  return typeof value === "string" && (ALLOWED_EFFORT_IDS as string[]).includes(value);
}

export function getModelById(id: ModelId) {
  return MODELS.find((model) => model.id === id) ?? MODELS.find((model) => model.id === DEFAULT_MODEL_ID)!;
}

export function getEffortById(id: EffortId) {
  return (
    EFFORT_LEVELS.find((effort) => effort.id === id) ??
    EFFORT_LEVELS.find((effort) => effort.id === DEFAULT_EFFORT_ID)!
  );
}

export const SYSTEM_PROMPT =
  "あなたはClaudeという名前の親切で高性能なAIアシスタントです。日本語で、正確かつ簡潔に回答してください。コードを提示する際は適切な言語のコードブロックを使用してください。";

export const AUTH_COOKIE_NAME = "claude_chat_session";
export const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export const GITHUB_TOKEN_COOKIE_NAME = "github_token";
export const GITHUB_OAUTH_STATE_COOKIE_NAME = "github_oauth_state";

export const TASKS_REPO_COOKIE_NAME = "tasks_repo_config";

export const ACCEPT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;

export type AcceptImageType = (typeof ACCEPT_IMAGE_TYPES)[number];

export function isAllowedImageType(value: string): value is AcceptImageType {
  return (ACCEPT_IMAGE_TYPES as readonly string[]).includes(value);
}

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const RATE_LIMIT_MAX_ATTEMPTS = 5;
