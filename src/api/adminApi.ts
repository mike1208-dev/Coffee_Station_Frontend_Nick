import { z } from "zod";
import { ApiError } from "./client";
import { getSessionAccount, waitLikeTheServer } from "./fakeAccounts";
import { localDate } from "../shared/lib/localDate";
import { BookingTimeSchema } from "../store/bookingStore";

// A booking as the admin API will send it (backend #47): with the phone, which
// only the admin may see.
export const AdminBookingSchema = z.object({
    id: z.string(),
    name: z.string(),
    phone: z.string(),
    date: z.string(), // "2026-12-18"
    time: BookingTimeSchema,
    guestCount: z.number(),
    note: z.string().nullable(),
});

export type AdminBooking = z.infer<typeof AdminBookingSchema>;

// ---------------------------------------------------------------------------
// FAKE ADMIN API until #59 connects the real one (backend #47).
// Pages and stores call only `adminApi`, so #59 changes this file (and drops ADMIN_ENABLED).
// Try: today and tomorrow have bookings, other days have none,
// and any day before 2020 answers with a server error.
// ---------------------------------------------------------------------------

export const ADMIN_ENABLED = import.meta.env.DEV;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FAKE_ERROR_BEFORE = "2020-01-01";

type SampleBooking = Omit<AdminBooking, "id" | "date">;

const TODAY_SAMPLES: SampleBooking[] = [
    { name: "Anna", phone: "555-0123", time: "Morning", guestCount: 2, note: null },
    { name: "Ben", phone: "555-0456", time: "Morning", guestCount: 4, note: "A high chair, please" },
    { name: "Chris", phone: "555-0789", time: "Afternoon", guestCount: 3, note: null },
    { name: "Dana", phone: "555-0321", time: "Evening", guestCount: 6, note: "Birthday" },
    { name: "Eli", phone: "555-0654", time: "Evening", guestCount: 1, note: null },
];

const TOMORROW_SAMPLES: SampleBooking[] = [
    { name: "Fay", phone: "555-0987", time: "Afternoon", guestCount: 2, note: null },
    { name: "Gus", phone: "555-0246", time: "Evening", guestCount: 5, note: "Window table if possible" },
];

const samplesFor = (date: string): AdminBooking[] => {
    const samples = date === localDate() ? TODAY_SAMPLES : date === localDate(1) ? TOMORROW_SAMPLES : [];
    return samples.map((booking, i) => ({ ...booking, id: `fake-${date}-${i}`, date }));
};

export const adminApi = {
    // GET /api/admin/bookings?date=YYYY-MM-DD: sorted by time, like the real API.
    getBookingsOfDay: async (date: string): Promise<AdminBooking[]> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!ADMIN_ENABLED) throw new ApiError("Admin is not available yet", 503);

        // The server checks the role on every request; the page only hides itself.
        const account = getSessionAccount();
        if (!account) throw new ApiError("Please log in", 401);
        if (account.user.role !== "Admin") throw new ApiError("Only the admin can see this", 403);

        if (!DATE_PATTERN.test(date)) throw new ApiError("Date must be YYYY-MM-DD", 400);
        if (date < FAKE_ERROR_BEFORE) throw new ApiError("Something went wrong on the server", 500);
        return samplesFor(date);
    },
};
