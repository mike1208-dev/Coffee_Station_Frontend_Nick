import { create } from "zustand";
import { api } from "../api/client";

export type BookingTime = "Morning" | "Afternoon" | "Evening";

// What the form sends. The names match the backend exactly.
export interface BookingInput {
    name: string;
    phone: string;
    date: string; // "YYYY-MM-DD"
    time: BookingTime;
    guestCount: number;
    note?: string;
}

// Only the response fields the success view shows.
export interface SavedBooking {
    name: string;
    date: string; // "2026-12-05T00:00:00.000Z"
    time: BookingTime;
    guestCount: number;
}

type bookingStoreType = {
    isSubmitting: boolean;
    error: string | null;
    savedBooking: SavedBooking | null;
    createBooking: (input: BookingInput) => Promise<void>;
    reset: () => void;
};

export const bookingStore = create<bookingStoreType>((set, get) => ({
    isSubmitting: false,
    error: null,
    savedBooking: null,

    createBooking: async (input) => {
        // A second click while the first request runs does nothing.
        if (get().isSubmitting) return;

        set({ isSubmitting: true, error: null });
        try {
            const booking = await api.post<SavedBooking>("/api/bookings", input);
            set({ savedBooking: booking, isSubmitting: false });
        } catch (err) {
            // The form keeps its values, so the customer can fix them and try again.
            const message = err instanceof Error ? err.message : "Something went wrong";
            set({ error: message, isSubmitting: false });
        }
    },

    // For "Book Another Table": back to an empty form with no old error.
    reset: () => {
        set({ error: null, savedBooking: null });
    },
}));
