import { create } from "zustand";
import { api, ApiError } from "../api/client";
import { z } from "zod";
import { getErrorMessage } from "../shared/lib/getErrorMessage";
import { authStore } from "./authStore";
import type { SubmitResult } from "./orderStore";

export const BookingTimeSchema = z.enum(["Morning", "Afternoon", "Evening"]);
export type BookingTime = z.infer<typeof BookingTimeSchema>;

// What the form sends. The names match the backend exactly.
// No name or phone: the server copies them from the logged-in account.
export interface BookingInput {
    date: string; // "YYYY-MM-DD"
    time: BookingTime;
    guestCount: number;
    note?: string;
}

// Only the response fields the success view shows.
const SavedBookingSchema = z.object({
    name: z.string(),
    date: z.string(), // "2026-12-05T00:00:00.000Z"
    time: BookingTimeSchema,
    guestCount: z.number(),
});

export type SavedBooking = z.infer<typeof SavedBookingSchema>;

type bookingStoreType = {
    isSubmitting: boolean;
    error: string | null;
    savedBooking: SavedBooking | null;
    createBooking: (input: BookingInput) => Promise<SubmitResult>;
    reset: () => void;
};

export const bookingStore = create<bookingStoreType>((set, get) => ({
    isSubmitting: false,
    error: null,
    savedBooking: null,

    createBooking: async (input) => {
        // A second click while the first request runs does nothing.
        if (get().isSubmitting) return "failed";

        set({ isSubmitting: true, error: null });
        try {
            const booking = await api.post("/api/bookings", input, SavedBookingSchema);
            set({ savedBooking: booking, isSubmitting: false });
            return "done";
        } catch (err) {
            // The form keeps its values, so the customer can fix them and try again
            // (after logging in, for a 401).
            if (err instanceof ApiError && err.status === 401) {
                authStore.setState({ user: null });
                set({ isSubmitting: false });
                return "login";
            }
            set({ error: getErrorMessage(err), isSubmitting: false });
            return "failed";
        }
    },

    // For "Book Another Table": back to an empty form with no old error.
    reset: () => {
        set({ error: null, savedBooking: null });
    },
}));
