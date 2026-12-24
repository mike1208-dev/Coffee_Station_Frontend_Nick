import { z } from "zod";
import { api } from "./client";
import { BookingTimeSchema } from "../store/bookingStore";

// A booking as the admin API sends it (backend #47): with the phone, which
// only the admin may see.
export const AdminBookingSchema = z.object({
    id: z.string(),
    name: z.string(),
    phone: z.string(),
    date: z.string(), // "2026-12-18T00:00:00.000Z"
    time: BookingTimeSchema,
    guestCount: z.number(),
    note: z.string().nullable(),
});

export type AdminBooking = z.infer<typeof AdminBookingSchema>;

// An order as the admin API sends it (backend #55).
export const AdminOrderSchema = z.object({
    id: z.string(),
    orderNumber: z.string(),
    customerName: z.string(),
    phone: z.string(),
    note: z.string().nullable(),
    status: z.enum(["Pending", "Confirmed", "Completed", "Cancelled"]),
    totalPrice: z.number(),
    createdAt: z.string(), // "2026-12-18T09:30:00.000Z"
    items: z.array(z.object({
        productName: z.string(),
        unitPrice: z.number(),
        quantity: z.number(),
    })),
});

export type AdminOrder = z.infer<typeof AdminOrderSchema>;

export const ORDERS_PAGE_SIZE = 10;

// The most the backend sends in one answer (its MAX_PAGE_SIZE).
const MAX_PAGE_SIZE = 100;

// The browser's time zone at that moment, in minutes, as the server wants it.
// Rounded: for old dates (before about 1850) the browser uses the old local time,
// which is not whole minutes (-558.98 in Tokyo).
const offsetAt = (moment: Date) => String(Math.round(moment.getTimezoneOffset()));

// Both need the admin's login: the server answers 401 without it and 403 for a Customer.
// The page only hides itself; the server checks the role on every request.
export const adminApi = {
    // GET /api/admin/bookings?date=YYYY-MM-DD: sorted by time, then by when they were made.
    // One answer holds at most 100 bookings and a full day can have more (3 times 40 guests),
    // so the next page is asked for while a page comes back full.
    getBookingsOfDay: async (date: string): Promise<AdminBooking[]> => {
        const bookings: AdminBooking[] = [];
        for (let page = 1; ; page++) {
            const query = new URLSearchParams({ date, limit: String(MAX_PAGE_SIZE), page: String(page) });
            const answer = await api.get(`/api/admin/bookings?${query}`, z.array(AdminBookingSchema));
            bookings.push(...answer);
            if (answer.length < MAX_PAGE_SIZE) return bookings;
        }
    },

    // GET /api/admin/orders?page=&limit=&date=&offset=&endOffset=: newest first. `date` null means all days.
    // `offset` and `endOffset` are the browser's time zone at that day's midnight and at
    // the next one, so the server uses the admin's day, not its own. They differ on a
    // summer time change day (23 or 25 hours).
    getOrders: async (page: number, date: string | null): Promise<AdminOrder[]> => {
        const query = new URLSearchParams({ page: String(page), limit: String(ORDERS_PAGE_SIZE) });
        if (date !== null) {
            const midnight = new Date(`${date}T00:00:00`);
            const nextMidnight = new Date(midnight);
            // setDate keeps 00:00 local time, also across a summer time change.
            nextMidnight.setDate(nextMidnight.getDate() + 1);
            query.set("date", date);
            query.set("offset", offsetAt(midnight));
            query.set("endOffset", offsetAt(nextMidnight));
        }
        return api.get(`/api/admin/orders?${query}`, z.array(AdminOrderSchema));
    },
};
