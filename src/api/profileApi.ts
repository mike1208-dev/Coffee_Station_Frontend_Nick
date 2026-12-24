import { z } from "zod";
import { ApiError } from "./client";
import { getSessionAccount, removeAccount, waitLikeTheServer, type FakeAccount } from "./fakeAccounts";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, PHONE_MAX_LENGTH } from "../shared/data/formLimits";

// The profile as the server will send it (GET /api/users/me, backend #54): never a password.
export const ProfileSchema = z.object({
    id: z.string(),
    username: z.string(),
    phone: z.string(),
    role: z.enum(["Customer", "Admin"]),
});

export type Profile = z.infer<typeof ProfileSchema>;

// ---------------------------------------------------------------------------
// FAKE PROFILE until #58 connects the real API (backend #54).
// Pages and stores call only `profileApi`, so #58 changes this file (and drops PROFILE_ENABLED).
// ---------------------------------------------------------------------------

// Its own flag: #55 puts login and register on the live site, but the profile page
// stays dev only until #58 connects it.
export const PROFILE_ENABLED = import.meta.env.DEV;

const PhoneSchema = z.string().trim()
    .min(1, "Phone is required")
    .max(PHONE_MAX_LENGTH, `Phone must be at most ${PHONE_MAX_LENGTH} characters`);

// The same rules as register: 4-128 characters, not trimmed (backend #58).
const NewPasswordSchema = z.string()
    .min(PASSWORD_MIN_LENGTH, `New password must be at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(PASSWORD_MAX_LENGTH, `New password must be at most ${PASSWORD_MAX_LENGTH} characters`);

// Like the real API: every call needs a login. 401 means "your session ended".
const getLoggedInAccount = async () => {
    const account = await getSessionAccount();
    if (!account) {
        throw new ApiError("Please log in", 401);
    }
    return account;
};

const toProfile = (account: FakeAccount): Profile => ({
    ...account.user,
    phone: account.phone,
});

export const profileApi = {
    // GET /api/users/me
    getProfile: async (): Promise<Profile> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!PROFILE_ENABLED) throw new ApiError("Profile is not available yet", 503);
        return toProfile(await getLoggedInAccount());
    },

    // PATCH /api/users/me: only the phone can change.
    updatePhone: async (phone: string): Promise<Profile> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!PROFILE_ENABLED) throw new ApiError("Profile is not available yet", 503);
        const account = await getLoggedInAccount();
        const parsed = PhoneSchema.safeParse(phone);
        if (!parsed.success) {
            throw new ApiError(parsed.error.issues[0].message, 400);
        }
        account.phone = parsed.data;
        return toProfile(account);
    },

    // PATCH /api/users/me/password: the user stays logged in on this device.
    // The real API also limits the tries; the fake doesn't. Its password is "fake-password".
    changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!PROFILE_ENABLED) throw new ApiError("Profile is not available yet", 503);
        const account = await getLoggedInAccount();
        // 400, not 401: the frontend treats 401 as "session ended" (backend #58).
        if (currentPassword !== account.password) {
            throw new ApiError("Current password is wrong", 400);
        }
        const parsed = NewPasswordSchema.safeParse(newPassword);
        if (!parsed.success) {
            throw new ApiError(parsed.error.issues[0].message, 400);
        }
        if (parsed.data === account.password) {
            throw new ApiError("New password must be different from the current one", 400);
        }
        account.password = parsed.data;
    },

    // DELETE /api/users/me: needs the current password, and logs the user out.
    deleteAccount: async (password: string): Promise<void> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!PROFILE_ENABLED) throw new ApiError("Profile is not available yet", 503);
        const account = await getLoggedInAccount();
        // 400, not 401: the frontend treats 401 as "session ended" (backend #54).
        if (password !== account.password) {
            throw new ApiError("Password is wrong", 400);
        }
        // The café must never be left without an admin.
        if (account.user.role === "Admin") {
            throw new ApiError("The admin account can't be deleted", 409);
        }
        await removeAccount(account.user.id);
    },
};
