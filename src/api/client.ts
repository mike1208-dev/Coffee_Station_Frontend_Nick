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

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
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
  // A "200 OK" without JSON is not our API (for example a wrong VITE_API_URL).
  if (body === null) {
    throw new ApiError("Something went wrong", res.status);
  }
  return body as T;
};

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data: unknown) =>
    request<T>(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
};

// The API sends paths like "/images/coffee-1.avif". The backend does not serve
// files, so the pictures live in this app's public/images folder instead.
export const imageSrc = (imageUrl: string) => imageUrl;
