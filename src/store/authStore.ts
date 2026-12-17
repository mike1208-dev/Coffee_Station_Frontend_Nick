import { create } from "zustand";
import { authApi, type AuthUser } from "../api/authApi";
import { getErrorMessage } from "../shared/lib/getErrorMessage";

// Who is logged in. Only { id, username, role }: never the password or a token.
// Hiding things for a logged-out user is only for comfort: the server checks every request.
type authStoreType = {
    user: AuthUser | null;
    isCheckingSession: boolean;
    isLoggingIn: boolean;
    isRegistering: boolean;
    error: string | null;
    checkSession: () => Promise<void>;
    login: (username: string, password: string) => Promise<AuthUser | null>;
    register: (username: string, password: string, phone: string) => Promise<AuthUser | null>;
    logout: () => Promise<void>;
    clearError: () => void;
};

export const authStore = create<authStoreType>((set, get) => ({
    user: null,
    // true from the start: Layout asks the server on load, and until it answers
    // we don't know who is logged in.
    isCheckingSession: true,
    isLoggingIn: false,
    isRegistering: false,
    error: null,

    // Asks the server once when the site opens, so a login survives a reload (#55).
    checkSession: async () => {
        set({ isCheckingSession: true });
        try {
            set({ user: await authApi.getMe() });
        } catch {
            // Can't tell: show the site as logged out. The server still decides.
            set({ user: null });
        } finally {
            set({ isCheckingSession: false });
        }
    },

    // Returns the user, so the page can send them on by role; null when it failed.
    login: async (username, password) => {
        // A second click while the first request runs does nothing.
        if (get().isLoggingIn) return null;

        set({ isLoggingIn: true, error: null });
        try {
            const user = await authApi.login(username, password);
            set({ user, isLoggingIn: false });
            return user;
        } catch (err) {
            set({ error: getErrorMessage(err), isLoggingIn: false });
            return null;
        }
    },

    // A new customer is logged in straight away. Returns the user; null when it failed.
    register: async (username, password, phone) => {
        // A second click while the first request runs does nothing.
        if (get().isRegistering) return null;

        set({ isRegistering: true, error: null });
        try {
            const user = await authApi.register(username, password, phone);
            set({ user, isRegistering: false });
            return user;
        } catch (err) {
            set({ error: getErrorMessage(err), isRegistering: false });
            return null;
        }
    },

    // The user is logged out here even if the request fails: the screen must not
    // keep showing a login the user asked to end.
    logout: async () => {
        try {
            await authApi.logout();
        } catch (err) {
            console.error("Logout request failed:", getErrorMessage(err));
        } finally {
            set({ user: null, error: null });
        }
    },

    // For example when the user starts typing again after a wrong login.
    clearError: () => {
        set({ error: null });
    },
}));
