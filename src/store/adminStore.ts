import { create } from "zustand";
import { ApiError } from "../api/client";
import { adminApi, type AdminBooking } from "../api/adminApi";
import { getErrorMessage } from "../shared/lib/getErrorMessage";
import { authStore } from "./authStore";

// The bookings of one day, for the admin page.
type adminStoreType = {
    date: string | null;
    bookings: AdminBooking[];
    isLoading: boolean;
    error: string | null;
    loadBookings: (date: string) => Promise<void>;
};

export const adminStore = create<adminStoreType>((set, get) => ({
    date: null,
    bookings: [],
    isLoading: false,
    error: null,

    loadBookings: async (date) => {
        set({ date, bookings: [], isLoading: true, error: null });
        try {
            const bookings = await adminApi.getBookingsOfDay(date);
            // The admin may have picked another day meanwhile: keep only the newest answer.
            if (get().date !== date) return;
            set({ bookings, isLoading: false });
        } catch (err) {
            if (get().date !== date) return;
            // 401: the session ended, so the site shows the user as logged out.
            if (err instanceof ApiError && err.status === 401) authStore.setState({ user: null });
            set({ error: getErrorMessage(err), isLoading: false });
        }
    },
}));
