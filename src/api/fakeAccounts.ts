import { authApi, type AuthUser } from "./authApi";

// ---------------------------------------------------------------------------
// FAKE PROFILE DATA for the fake profile and admin pages.
// The login is real (#55): these fakes ask the real API who is logged in,
// and keep only the phone and a fake password in memory (a reload starts again).
// #58 and #59 replace the fakes with the real API, and then this file is deleted.
// ---------------------------------------------------------------------------

export const FAKE_DELAY_MS = 500;

// The fake profile cannot know the real password, so it uses this one
// for "change password" and "delete account" in dev.
const FAKE_PASSWORD = "fake-password";
const FAKE_PHONE = "555-0100";

export type FakeAccount = { user: AuthUser; password: string; phone: string };

const fakeAccounts = new Map<string, FakeAccount>();

// Waits like a real request, so the loading state shows.
export const waitLikeTheServer = () => new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS));

// The logged-in user (asked from the real API) with their fake phone and password, or null.
export const getSessionAccount = async (): Promise<FakeAccount | null> => {
    const user = await authApi.getMe();
    if (!user) return null;
    let account = fakeAccounts.get(user.id);
    if (!account) {
        account = { user, password: FAKE_PASSWORD, phone: FAKE_PHONE };
        fakeAccounts.set(user.id, account);
    }
    return account;
};

// The fake delete: forgets the fake data and ends the real session.
// The real account stays until #58 calls DELETE /api/users/me.
export const removeAccount = async (id: string) => {
    fakeAccounts.delete(id);
    await authApi.logout();
};
