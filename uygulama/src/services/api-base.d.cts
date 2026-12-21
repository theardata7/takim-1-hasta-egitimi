export function resolveApiBase(options: {
  platform: string;
  development?: boolean;
  webUrl?: string;
  nativeUrl?: string;
  hostUri?: string | null;
}): string;
