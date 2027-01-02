import { Platform } from "react-native";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { resolveApiBase } from "./api-base.cjs";
import { authResponseError, isApiEnvelope } from "./auth-response.cjs";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: "patient" | "admin";
  createdAt?: string;
};

type ApiEnvelope<T> = {
  basarili: boolean;
  hata?: string;
} & T;

const TOKEN_KEY = "iyi-yasam.auth-token";
const USER_KEY = "iyi-yasam.auth-user";

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

function apiBaseUrl() {
  return resolveApiBase({
    platform: Platform.OS,
    development: __DEV__,
    webUrl: process.env.EXPO_PUBLIC_WEB_API_URL,
    nativeUrl: process.env.EXPO_PUBLIC_API_URL,
    hostUri: Constants.expoConfig?.hostUri,
  });
}

async function readToken() {
  if (Platform.OS === "web") return null;
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function storeSession(user: AuthUser, token?: string) {
  if (Platform.OS === "web") {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    return;
  }
  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else if (!(await SecureStore.getItemAsync(TOKEN_KEY))) {
    throw new Error("Sunucu güvenli oturum anahtarı döndürmedi.");
  }
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
}

export async function clearStoredSession() {
  if (Platform.OS === "web") {
    window.localStorage.removeItem(USER_KEY);
    return;
  }
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
  ]);
}

export async function getStoredUser(): Promise<AuthUser | null> {
  try {
    const raw =
      Platform.OS === "web"
        ? window.localStorage.getItem(USER_KEY)
        : await SecureStore.getItemAsync(USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw) as AuthUser;
    if (
      typeof user.id !== "string" ||
      typeof user.fullName !== "string" ||
      (user.role !== "patient" && user.role !== "admin")
    ) {
      await clearStoredSession();
      return null;
    }
    return user;
  } catch (error) {
    if (error instanceof SyntaxError) {
      await clearStoredSession();
      return null;
    }
    throw error;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false
): Promise<ApiEnvelope<T>> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (Platform.OS === "web") {
    headers.set("X-Auth-Transport", "cookie");
  } else if (authenticated) {
    const token = await readToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...options,
    headers,
    credentials: Platform.OS === "web" ? "include" : "omit",
  });
  const text = await response.text();
  let body: ApiEnvelope<T>;
  try {
    body = JSON.parse(text) as ApiEnvelope<T>;
  } catch {
    throw new AuthApiError(authResponseError(response.status, null), response.status);
  }
  if (!isApiEnvelope(body) || !response.ok || body.basarili === false) {
    throw new AuthApiError(
      authResponseError(response.status, body),
      response.status
    );
  }
  return body;
}

export async function login(email: string, password: string) {
  const body = await request<{ kullanici: AuthUser; token?: string }>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );
  await storeSession(body.kullanici, body.token);
  return body.kullanici;
}

export async function register(
  fullName: string,
  email: string,
  password: string
) {
  const body = await request<{ kullanici: AuthUser; token?: string }>(
    "/api/auth/register",
    {
      method: "POST",
      body: JSON.stringify({
        fullName,
        email,
        password,
        termsAccepted: true,
      }),
    }
  );
  await storeSession(body.kullanici, body.token);
  return body.kullanici;
}

export async function getCurrentUser() {
  try {
    const body = await request<{ kullanici: AuthUser }>(
      "/api/auth/me",
      {},
      true
    );
    await storeSession(body.kullanici);
    return body.kullanici;
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) {
      await clearStoredSession();
      return null;
    }
    throw error;
  }
}

export async function updateProfile(fullName: string) {
  const body = await request<{ kullanici: AuthUser }>(
    "/api/auth/profile",
    { method: "PATCH", body: JSON.stringify({ fullName }) },
    true
  );
  await storeSession(body.kullanici);
  return body.kullanici;
}

export async function logout() {
  try {
    await request("/api/auth/logout", { method: "POST" }, true);
  } finally {
    await clearStoredSession();
  }
}

export async function deleteAccount(password: string) {
  await request(
    "/api/auth/account",
    { method: "DELETE", body: JSON.stringify({ password }) },
    true
  );
  await clearStoredSession();
}

export async function fetchActivityProgress<T>() {
  const body = await request<{ ilerleme: T | null }>(
    "/api/me/activity-progress",
    {},
    true
  );
  return body.ilerleme;
}

export async function persistActivityProgress(progress: unknown) {
  await request(
    "/api/me/activity-progress",
    { method: "PUT", body: JSON.stringify({ ilerleme: progress }) },
    true
  );
}

export async function fetchPublicActivityProgram() {
  const body = await request<{
    program: {
      title: string;
      description: string;
      durationDays: number;
      days: (Record<string, unknown> & { day: number; title: string })[];
    };
  }>("/api/activity/program");
  return body.program;
}

export async function fetchPublishedArticles() {
  const body = await request<{
    articles: { id: number | string; title: string; body: string }[];
  }>("/api/education/articles");
  return body.articles;
}

export async function fetchPublishedArticle(id: string | number) {
  const body = await request<{
    article: { id: number | string; title: string; body: string };
  }>(`/api/education/articles/${encodeURIComponent(String(id))}`);
  return body.article;
}

export async function fetchPublishedAnnouncements() {
  const body = await request<{
    announcements: {
      id: number | string;
      title: string;
      body: string;
    }[];
  }>("/api/announcements");
  return body.announcements;
}

export async function fetchAdminSummary() {
  const body = await request<{ ozet: Record<string, number | null> }>(
    "/api/admin/summary",
    {},
    true
  );
  return body.ozet;
}

export async function fetchAdminUsers(
  limit = 50,
  offset = 0,
  search = ""
) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    search,
  });
  const body = await request<{ kullanicilar: AdminUser[]; toplam: number }>(
    `/api/admin/users?${params.toString()}`,
    {},
    true
  );
  return { users: body.kullanicilar, total: body.toplam };
}

export type AdminUser = AuthUser & { isActive: boolean };

export async function setAdminUserActive(id: string, isActive: boolean) {
  const body = await request<{ kullanici: AdminUser }>(
    `/api/admin/users/${encodeURIComponent(id)}/active`,
    { method: "PATCH", body: JSON.stringify({ isActive }) },
    true
  );
  return body.kullanici;
}

export type AdminArticle = {
  id: number | string;
  title: string;
  body: string;
  status: "draft" | "published";
};

export type AdminAnnouncement = {
  id: number | string;
  title: string;
  body: string;
  is_published: boolean;
};

export type AdminContent = {
  program: {
    title: string;
    description: string;
    durationDays: number;
    days: {
      day: number;
      title: string;
      content: {
        motivation: string;
        durationMinutes: number;
      };
    }[];
  } | null;
  articles: AdminArticle[];
  announcements: AdminAnnouncement[];
  settings: Record<string, unknown>;
};

export async function fetchAdminContent() {
  const body = await request<{ icerik: AdminContent }>(
    "/api/admin/content",
    {},
    true
  );
  return body.icerik;
}

export async function saveAdminArticle(
  article: Pick<AdminArticle, "title" | "body" | "status">,
  id?: string | number
) {
  const body = await request(
    id === undefined ? "/api/admin/articles" : `/api/admin/articles/${id}`,
    {
      method: id === undefined ? "POST" : "PATCH",
      body: JSON.stringify(article),
    },
    true
  );
  return body;
}

export async function removeAdminArticle(id: string | number) {
  await request(`/api/admin/articles/${id}`, { method: "DELETE" }, true);
}

export async function saveAdminAnnouncement(
  announcement: {
    title: string;
    body: string;
    isPublished: boolean;
    startsAt?: string | null;
    endsAt?: string | null;
  },
  id?: string | number
) {
  return request(
    id === undefined
      ? "/api/admin/announcements"
      : `/api/admin/announcements/${id}`,
    {
      method: id === undefined ? "POST" : "PATCH",
      body: JSON.stringify(announcement),
    },
    true
  );
}

export async function removeAdminAnnouncement(id: string | number) {
  await request(`/api/admin/announcements/${id}`, { method: "DELETE" }, true);
}

export async function updateAdminActivityDay(
  day: number,
  input: { title: string; motivation: string; durationMinutes: number }
) {
  return request(
    `/api/admin/program-days/${day}`,
    { method: "PATCH", body: JSON.stringify(input) },
    true
  );
}


export async function requestPasswordReset(email:string){
 return request<{mesaj?:string}>("/api/auth/password-reset/request",{method:"POST",body:JSON.stringify({email})});
}
export async function confirmPasswordReset(token:string,password:string){
 return request("/api/auth/password-reset/confirm",{method:"POST",body:JSON.stringify({token,password})});
}
