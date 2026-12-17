import { create } from "zustand";
import { ApiError } from "../api/client";
import { profileApi, type Profile } from "../api/profileApi";
import { getErrorMessage } from "../shared/lib/getErrorMessage";
import { authStore } from "./authStore";

// The logged-in user's profile (phone included), for the profile page.
// Each form has its own error, so a phone error doesn't show in the delete box.
type profileStoreType = {
    profile: Profile | null;
    isLoading: boolean;
    loadError: string | null;
    isSavingPhone: boolean;
    phoneError: string | null;
    isPhoneSaved: boolean;
    isChangingPassword: boolean;
    passwordError: string | null;
    isPasswordChanged: boolean;
    isDeleting: boolean;
    deleteError: string | null;
    loadProfile: () => Promise<void>;
    updatePhone: (phone: string) => Promise<string | null>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
    showPasswordError: (message: string) => void;
    deleteAccount: (password: string) => Promise<boolean>;
    clearMessages: () => void;
};

// 401: the session ended, so the site shows the user as logged out
// (the profile page then sends them to login).
const handleSessionEnded = (err: unknown) => {
    if (err instanceof ApiError && err.status === 401) {
        authStore.setState({ user: null });
    }
};

export const profileStore = create<profileStoreType>((set, get) => ({
    profile: null,
    isLoading: false,
    loadError: null,
    isSavingPhone: false,
    phoneError: null,
    isPhoneSaved: false,
    isChangingPassword: false,
    passwordError: null,
    isPasswordChanged: false,
    isDeleting: false,
    deleteError: null,

    loadProfile: async () => {
        set({ isLoading: true, loadError: null });
        try {
            set({ profile: await profileApi.getProfile(), isLoading: false });
        } catch (err) {
            handleSessionEnded(err);
            set({ profile: null, loadError: getErrorMessage(err), isLoading: false });
        }
    },

    // Returns the phone as the server saved it (trimmed), so the form can show that; null on error.
    updatePhone: async (phone) => {
        // A second click while the first request runs does nothing.
        if (get().isSavingPhone) return null;

        set({ isSavingPhone: true, phoneError: null, isPhoneSaved: false });
        try {
            const profile = await profileApi.updatePhone(phone);
            set({ profile, isSavingPhone: false, isPhoneSaved: true });
            return profile.phone;
        } catch (err) {
            handleSessionEnded(err);
            set({ phoneError: getErrorMessage(err), isSavingPhone: false });
            return null;
        }
    },

    // Returns true when the password changed, so the form can clear itself.
    changePassword: async (currentPassword, newPassword) => {
        if (get().isChangingPassword) return false;

        set({ isChangingPassword: true, passwordError: null, isPasswordChanged: false });
        try {
            await profileApi.changePassword(currentPassword, newPassword);
            set({ isChangingPassword: false, isPasswordChanged: true });
            return true;
        } catch (err) {
            handleSessionEnded(err);
            set({ passwordError: getErrorMessage(err), isChangingPassword: false });
            return false;
        }
    },

    // For a check the form makes itself before sending (the two new passwords differ).
    showPasswordError: (message) => {
        set({ passwordError: message, isPasswordChanged: false });
    },

    // Returns true when the account is gone; the user is then logged out.
    deleteAccount: async (password) => {
        if (get().isDeleting) return false;

        set({ isDeleting: true, deleteError: null });
        try {
            await profileApi.deleteAccount(password);
            set({ profile: null, isDeleting: false });
            authStore.setState({ user: null });
            return true;
        } catch (err) {
            handleSessionEnded(err);
            set({ deleteError: getErrorMessage(err), isDeleting: false });
            return false;
        }
    },

    // Old messages must not greet the user next time they open the page.
    clearMessages: () => {
        set({ loadError: null, phoneError: null, isPhoneSaved: false, passwordError: null, isPasswordChanged: false, deleteError: null });
    },
}));
