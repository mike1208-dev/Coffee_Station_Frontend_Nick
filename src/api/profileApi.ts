import { z } from "zod";
import { ApiError } from "./client";
import { endSession, getSessionAccount, removeAccount, waitLikeTheServer } from "./fakeAccounts";
import { PHONE_MAX_LENGTH } from "../shared/data/formLimits";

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

// Like the real API: every call needs a login. 401 means "your session ended".
const getLoggedInAccount = () => {
    const account = getSessionAccount();
    if (!account) {
        throw new ApiError("Please log in", 401);
    }
    return account;
};

const toProfile = (account: NonNullable<ReturnType<typeof getSessionAccount>>): Profile => ({
    ...account.user,
    phone: account.phone,
});

export const profileApi = {
    // GET /api/users/me
    getProfile: async (): Promise<Profile> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!PROFILE_ENABLED) throw new ApiError("Profile is not available yet", 503);
        return toProfile(getLoggedInAccount());
    },

    // PATCH /api/users/me: only the phone can change.
    updatePhone: async (phone: string): Promise<Profile> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!PROFILE_ENABLED) throw new ApiError("Profile is not available yet", 503);
        const account = getLoggedInAccount();
        const parsed = PhoneSchema.safeParse(phone);
        if (!parsed.success) {
            throw new ApiError(parsed.error.issues[0].message, 400);
        }
        account.phone = parsed.data;
        return toProfile(account);
    },

    // DELETE /api/users/me: needs the current password, and logs the user out.
    deleteAccount: async (password: string): Promise<void> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!PROFILE_ENABLED) throw new ApiError("Profile is not available yet", 503);
        const account = getLoggedInAccount();
        // 400, not 401: the frontend treats 401 as "session ended" (backend #54).
        if (password !== account.password) {
            throw new ApiError("Password is wrong", 400);
        }
        // The café must never be left without an admin.
        if (account.user.role === "Admin") {
            throw new ApiError("The admin account can't be deleted", 409);
        }
        removeAccount(account.user.id);
        endSession();
    },
};
