import type { AuthUser } from "./authApi";

// ---------------------------------------------------------------------------
// THE FAKE "DATABASE" for the fake login, register (#41, #49) and profile (#51).
// It lives only in memory: a reload starts again from the two accounts below.
// #55 and #58 replace the fakes with the real API, and then this file is deleted.
// ---------------------------------------------------------------------------

// The live site is built from develop, so the fakes are on only with `npm run dev`.
const FAKES_ENABLED = import.meta.env.DEV;

export const FAKE_DELAY_MS = 500;

export type FakeAccount = { user: AuthUser; password: string; phone: string };

// Empty in the live build, so nobody can log in there even by typing /login.
// Try: admin / fake-password  or  customer / fake-password, or register a new customer.
const FAKE_PASSWORD = FAKES_ENABLED ? "fake-password" : null;
const fakeAccounts: FakeAccount[] = FAKES_ENABLED && FAKE_PASSWORD ? [
    { user: { id: "fake-admin", username: "admin", role: "Admin" }, password: FAKE_PASSWORD, phone: "555-0100" },
    { user: { id: "fake-customer", username: "customer", role: "Customer" }, password: FAKE_PASSWORD, phone: "555-0111" },
] : [];

// Plays the part of the login cookie: the id of the logged-in account.
let sessionUserId: string | null = null;

// Waits like a real request, so the loading state shows.
export const waitLikeTheServer = () => new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS));

export const findAccountByUsername = (username: string) =>
    fakeAccounts.find((account) => account.user.username === username.trim().toLowerCase());

export const addAccount = (account: FakeAccount) => {
    fakeAccounts.push(account);
};

export const removeAccount = (id: string) => {
    const index = fakeAccounts.findIndex((account) => account.user.id === id);
    if (index !== -1) fakeAccounts.splice(index, 1);
};

export const startSession = (id: string) => {
    sessionUserId = id;
};

export const endSession = () => {
    sessionUserId = null;
};

// The logged-in account, or null.
export const getSessionAccount = () =>
    fakeAccounts.find((account) => account.user.id === sessionUserId) ?? null;
