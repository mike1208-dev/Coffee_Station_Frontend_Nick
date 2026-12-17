import { z } from "zod";
import { ApiError } from "./client";

// The logged-in user as the server will send it: never a password or a token.
export const AuthUserSchema = z.object({
    id: z.string(),
    username: z.string(),
    role: z.enum(["Customer", "Admin"]),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

// ---------------------------------------------------------------------------
// FAKE LOGIN until #55 connects the real API (backend #46).
// Pages and stores call only `authApi`, so #55 changes this file (and drops LOGIN_ENABLED).
// The fake users have no real data behind them: there is nothing to protect yet.
// Try: admin / fake-password  or  customer / fake-password
// ---------------------------------------------------------------------------

// The live site is built from develop, so the fake login is on only with `npm run dev`.
// #55 removes this flag together with the fake.
export const LOGIN_ENABLED = import.meta.env.DEV;

const FAKE_DELAY_MS = 500;
const FAKE_PASSWORD = LOGIN_ENABLED ? "fake-password" : null;
// Empty in the live build, so nobody can log in there even by typing /login.
const FAKE_USERS: AuthUser[] = LOGIN_ENABLED ? [
    { id: "fake-admin", username: "admin", role: "Admin" },
    { id: "fake-customer", username: "customer", role: "Customer" },
] : [];

// Plays the part of the login cookie. It's lost on reload; the real cookie (#55) is not.
let fakeSessionUser: AuthUser | null = null;

// Waits like a real request, so the loading state shows.
const waitLikeTheServer = () => new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS));

export const authApi = {
    // POST /api/auth/login
    login: async (username: string, password: string): Promise<AuthUser> => {
        await waitLikeTheServer();
        const user = FAKE_USERS.find((u) => u.username === username.trim().toLowerCase());
        if (!user || password !== FAKE_PASSWORD) {
            // The same message for a wrong username or password, like the real API.
            throw new ApiError("Wrong username or password", 401);
        }
        fakeSessionUser = user;
        return user;
    },

    // POST /api/auth/logout
    logout: async (): Promise<void> => {
        await waitLikeTheServer();
        fakeSessionUser = null;
    },

    // GET /api/users/me: null when nobody is logged in.
    getMe: async (): Promise<AuthUser | null> => {
        await waitLikeTheServer();
        return fakeSessionUser;
    },
};
