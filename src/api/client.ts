import { z, type ZodType } from "zod";
import { DEFAULT_ERROR_MESSAGE } from "../shared/lib/getErrorMessage";

// Empty on the live site: requests go to /api on this website (see functions/api).
const API_URL = import.meta.env.VITE_API_URL ?? "";

// An error the UI can show: the server's message plus the HTTP status (0 = no connection).
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// The shape of our API's error answers: { error: { message } }.
const ErrorBodySchema = z.object({ error: z.object({ message: z.string() }) });

// For answers with no body (204), like logout.
export const NoContentSchema = z.undefined();

// Shown when a 429 has no message we can read.
const TOO_MANY_TRIES_MESSAGE = "Too many tries. Please try again later.";

// The auth endpoints answer a 401 themselves (a wrong login, an ended session),
// so a 401 from them must not start a refresh.
const AUTH_PATH = "/api/auth/";

const send = async (path: string, init?: RequestInit): Promise<Response> => {
  try {
    // "include": the login cookies go with every request, also to VITE_API_URL in dev.
    // The frontend never reads them: they are HttpOnly.
    return await fetch(`${API_URL}${path}`, { ...init, credentials: "include" });
  } catch {
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }
};

// A refresh token works only once, and using an old one again ends every session.
// So requests that get a 401 at the same time share one refresh.
let refreshing: Promise<boolean> | null = null;

const refreshOnce = () =>
  send(`${AUTH_PATH}refresh-token`, { method: "POST" })
    .then((res) => res.ok)
    .catch(() => false);

// The tabs of one browser share the cookies, so they must not refresh at the same
// time either: the lock makes them wait for each other, and a later tab then sends
// the new refresh token. Without Web Locks (only on https or localhost) each tab
// refreshes on its own.
const refreshOneTabAtATime = () =>
  "locks" in navigator ? navigator.locks.request("refresh-session", refreshOnce) : refreshOnce();

const refreshSession = () => {
  refreshing ??= refreshOneTabAtATime().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

const request = async <T>(path: string, schema: ZodType<T>, init?: RequestInit): Promise<T> => {
  let res = await send(path, init);

  // The access token lasts 15 minutes: get a new pair once and try again.
  // If that fails too, the 401 goes to the store, which shows the user as logged out.
  if (res.status === 401 && !path.startsWith(AUTH_PATH) && (await refreshSession())) {
    res = await send(path, init);
  }

  // A 204 has no body. A 429 or 500 may not be JSON, so a bad body becomes null instead of a crash.
  const body: unknown = res.status === 204 ? undefined : await res.json().catch(() => null);

  if (!res.ok) {
    const parsed = ErrorBodySchema.safeParse(body);
    const fallback = res.status === 429 ? TOO_MANY_TRIES_MESSAGE : DEFAULT_ERROR_MESSAGE;
    throw new ApiError(parsed.success ? parsed.data.error.message : fallback, res.status);
  }
  // Check the shape: an unexpected answer becomes an error message, not a crash.
  const result = schema.safeParse(body);
  if (!result.success) {
    console.error(`Unexpected answer from ${path}:`, result.error.issues);
    throw new ApiError("The server sent an unexpected answer. Please try again later.", res.status);
  }
  return result.data;
};

const withJson = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

export const api = {
  get: <T>(path: string, schema: ZodType<T>) => request(path, schema),
  post: <T>(path: string, data: unknown, schema: ZodType<T>) => request(path, schema, withJson("POST", data)),
  patch: <T>(path: string, data: unknown, schema: ZodType<T>) => request(path, schema, withJson("PATCH", data)),
  delete: <T>(path: string, data: unknown, schema: ZodType<T>) => request(path, schema, withJson("DELETE", data)),
  // A POST without a body, like logout.
  postEmpty: <T>(path: string, schema: ZodType<T>) => request(path, schema, { method: "POST" }),
};
