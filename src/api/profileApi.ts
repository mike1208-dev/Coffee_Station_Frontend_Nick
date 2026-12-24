import { z } from "zod";
import { api, NoContentSchema } from "./client";
import { AuthUserSchema } from "./authApi";

// The profile as the server sends it (GET /api/users/me, backend #54): never a password.
export const ProfileSchema = z.object({
    id: z.string(),
    username: z.string(),
    phone: z.string(),
    role: z.enum(["Customer", "Admin"]),
});

export type Profile = z.infer<typeof ProfileSchema>;

// GET and PATCH /api/users/me answer { user } with the phone.
const ProfileAnswerSchema = z.object({ user: ProfileSchema });

// PATCH /api/users/me/password answers { user } without the phone, plus new login cookies.
const PasswordAnswerSchema = z.object({ user: AuthUserSchema });

// The server checks every rule. A wrong password is a 400, not a 401:
// the stores read 401 as "the session ended".
export const profileApi = {
    // GET /api/users/me
    getProfile: async (): Promise<Profile> =>
        (await api.get("/api/users/me", ProfileAnswerSchema)).user,

    // PATCH /api/users/me: only the phone can change. The answer has the saved (trimmed) phone.
    updatePhone: async (phone: string): Promise<Profile> =>
        (await api.patch("/api/users/me", { phone }, ProfileAnswerSchema)).user,

    // PATCH /api/users/me/password: the other devices are logged out,
    // and this one gets new cookies, so it stays logged in.
    changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
        await api.patch("/api/users/me/password", { currentPassword, newPassword }, PasswordAnswerSchema);
    },

    // DELETE /api/users/me: needs the current password; the server clears the login cookies (204).
    deleteAccount: async (password: string): Promise<void> => {
        await api.delete("/api/users/me", { password }, NoContentSchema);
    },
};
