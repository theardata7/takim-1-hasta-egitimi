export type NormalizedChatMessage = {
  role: "user" | "model";
  text: string;
};

export type ChatResult = {
  status: number;
  body: {
    basarili: boolean;
    hata?: string;
    cevap?: string;
    model?: string;
    uyari?: string;
  };
};

export type ChatService = {
  isConfigured(): boolean;
  answer(body: unknown): Promise<ChatResult>;
};

export function createChatService(options?: {
  apiKey?: string;
  GoogleGenAIImpl?: new (options: { apiKey: string }) => {
    interactions: {
      create(
        request: {
          model: string;
          input: Array<{
            type: "user_input" | "model_output";
            content: Array<{ type: "text"; text: string }>;
          }>;
          system_instruction: string;
          store: false;
        },
        options: {
          timeout_ms: number;
          retries: { strategy: "none" };
        }
      ): Promise<{ output_text?: string }>;
    };
  };
}): ChatService;

export function normalizeRequest(body: unknown):
  | { error: string }
  | { message: string; history: NormalizedChatMessage[] };

export function buildInteractionInput(
  history: NormalizedChatMessage[],
  message: string
): Array<{
  type: "user_input" | "model_output";
  content: Array<{ type: "text"; text: string }>;
}>;

export function isEmergency(message: string): boolean;
export function errorStatus(error: unknown): number;
export function shouldUseFallback(error: unknown): boolean;
export function mapProviderError(error: unknown): {
  status: number;
  hata: string;
};
export const MODEL: string;
export const FALLBACK_MODEL: string;
export const MAX_MESSAGE_LENGTH: number;
export const MAX_HISTORY_LENGTH: number;
export const HISTORY_LIMIT: number;
