import { z } from "zod";
import { api, ApiError, NoContentSchema } from "./client";

// The logged-in user as the server sends it: never a password or a token.
export const AuthUserSchema = z.object({
    id: z.string(),
    username: z.string(),
    role: z.enum(["Customer", "Admin"]),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

// Login, register and GET /api/users/me all answer { user }.
// GET /api/users/me also sends the phone; it is dropped here (the profile page asks for it itself).
const UserAnswerSchema = z.object({ user: AuthUserSchema });

// The login lives in two HttpOnly cookies that the server sets and clears.
// The frontend never sees a token; it only sends the cookies (see client.ts).
export const authApi = {
    // POST /api/auth/register: a new Customer, logged in straight away.
    // The server checks every rule (backend #52); the form only helps.
    register: async (username: string, password: string, phone: string): Promise<AuthUser> =>
        (await api.post("/api/auth/register", { username, password, phone }, UserAnswerSchema)).user,

    // POST /api/auth/login
    login: async (username: string, password: string): Promise<AuthUser> =>
        (await api.post("/api/auth/login", { username, password }, UserAnswerSchema)).user,

    // POST /api/auth/logout: ends the session and clears both cookies.
    logout: async (): Promise<void> => {
        await api.postEmpty("/api/auth/logout", NoContentSchema);
    },

    // GET /api/users/me: null when nobody is logged in (or the session ended).
    getMe: async (): Promise<AuthUser | null> => {
        try {
            return (await api.get("/api/users/me", UserAnswerSchema)).user;
        } catch (err) {
            if (err instanceof ApiError && err.status === 401) return null;
            throw err;
        }
    },
};
