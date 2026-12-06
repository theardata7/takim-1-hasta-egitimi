export type NormalizedChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export type ChatResult = {
  status: number;
  body: {
    basarili: boolean;
    hata?: string;
    cevap?: string;
    model?: string;
  };
};

export type ChatService = {
  isConfigured(): boolean;
  answer(body: unknown): Promise<ChatResult>;
};

export function createChatService(options?: {
  apiKey?: string;
  model?: string;
  fetchImpl?: typeof fetch;
}): ChatService;

export function normalizeRequest(body: unknown):
  | { error: string }
  | { message: string; history: NormalizedChatMessage[] };

export function mapProviderError(status: number, error?: unknown): {
  status: number;
  hata: string;
};
export const API_URL: string;
export const MODEL: string;
export const MAX_MESSAGE_LENGTH: number;
export const MAX_HISTORY_LENGTH: number;
export const HISTORY_LIMIT: number;
