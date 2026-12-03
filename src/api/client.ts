import type { ZodType } from "zod";

const API_URL = import.meta.env.VITE_API_URL;

// An error the UI can show: the server's message plus the HTTP status (0 = no connection).
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type ErrorBody = { error?: { message?: string } } | null;

const request = async <T>(path: string, schema: ZodType<T>, init?: RequestInit): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }

  // A 429 or 500 may not be JSON, so a bad body becomes null instead of a crash.
  const body: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const message = (body as ErrorBody)?.error?.message;
    throw new ApiError(message ?? "Something went wrong", res.status);
  }
  // Check the shape: an unexpected answer becomes an error message, not a crash.
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError("The server sent an unexpected answer. Please try again later.", res.status);
  }
  return result.data;
};

export const api = {
  get: <T>(path: string, schema: ZodType<T>) => request(path, schema),
  post: <T>(path: string, data: unknown, schema: ZodType<T>) =>
    request(path, schema, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};
