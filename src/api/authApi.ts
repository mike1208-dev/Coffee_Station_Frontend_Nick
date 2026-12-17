import { z } from "zod";
import { ApiError } from "./client";
import {
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PHONE_MAX_LENGTH,
    USERNAME_MAX_LENGTH,
    USERNAME_MIN_LENGTH,
} from "../shared/data/formLimits";

// The logged-in user as the server will send it: never a password or a token.
export const AuthUserSchema = z.object({
    id: z.string(),
    username: z.string(),
    role: z.enum(["Customer", "Admin"]),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

// ---------------------------------------------------------------------------
// FAKE LOGIN AND REGISTER until #55 connects the real API (backend #46 and #52).
// Pages and stores call only `authApi`, so #55 changes this file (and drops LOGIN_ENABLED).
// The fake users have no real data behind them: there is nothing to protect yet.
// Try: admin / fake-password  or  customer / fake-password, or register a new customer.
// ---------------------------------------------------------------------------

// The live site is built from develop, so the fake login is on only with `npm run dev`.
// #55 removes this flag together with the fake.
export const LOGIN_ENABLED = import.meta.env.DEV;

const FAKE_DELAY_MS = 500;
const FAKE_PASSWORD = LOGIN_ENABLED ? "fake-password" : null;

type FakeAccount = { user: AuthUser; password: string };

// Empty in the live build, so nobody can log in there even by typing /login.
// Customers registered with the fake are added here and are lost on reload.
const fakeAccounts: FakeAccount[] = LOGIN_ENABLED && FAKE_PASSWORD ? [
    { user: { id: "fake-admin", username: "admin", role: "Admin" }, password: FAKE_PASSWORD },
    { user: { id: "fake-customer", username: "customer", role: "Customer" }, password: FAKE_PASSWORD },
] : [];

// The same rules as the backend's register (backend #52). The browser checks them too,
// but the server must never trust the browser, so the fake doesn't either.
const RegisterSchema = z.object({
    username: z.string().trim().toLowerCase()
        .min(USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters`)
        .max(USERNAME_MAX_LENGTH, `Username must be at most ${USERNAME_MAX_LENGTH} characters`)
        .regex(/^[a-z0-9_]+$/, "Username can only use letters, numbers and _"),
    // Not trimmed: a space can be part of a password.
    password: z.string()
        .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
        .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters`),
    phone: z.string().trim()
        .min(1, "Phone is required")
        .max(PHONE_MAX_LENGTH, `Phone must be at most ${PHONE_MAX_LENGTH} characters`),
});

// Plays the part of the login cookie. It's lost on reload; the real cookie (#55) is not.
let fakeSessionUser: AuthUser | null = null;

// Waits like a real request, so the loading state shows.
const waitLikeTheServer = () => new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS));

const findAccount = (username: string) =>
    fakeAccounts.find((account) => account.user.username === username.trim().toLowerCase());

export const authApi = {
    // POST /api/auth/register: a new Customer, logged in straight away.
    register: async (username: string, password: string, phone: string): Promise<AuthUser> => {
        await waitLikeTheServer();
        if (!LOGIN_ENABLED) {
            throw new ApiError("Register is not available yet", 503);
        }
        const parsed = RegisterSchema.safeParse({ username, password, phone });
        if (!parsed.success) {
            throw new ApiError(parsed.error.issues[0].message, 400);
        }
        if (findAccount(parsed.data.username)) {
            throw new ApiError("This username is taken", 409);
        }
        // The role is always Customer: the page can't ask for another one.
        const user: AuthUser = { id: `fake-${parsed.data.username}`, username: parsed.data.username, role: "Customer" };
        fakeAccounts.push({ user, password: parsed.data.password });
        fakeSessionUser = user;
        return user;
    },

    // POST /api/auth/login
    login: async (username: string, password: string): Promise<AuthUser> => {
        await waitLikeTheServer();
        const account = findAccount(username);
        if (!account || password !== account.password) {
            // The same message for a wrong username or password, like the real API.
            throw new ApiError("Wrong username or password", 401);
        }
        fakeSessionUser = account.user;
        return account.user;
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
