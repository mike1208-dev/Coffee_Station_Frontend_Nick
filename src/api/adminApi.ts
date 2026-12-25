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

const DAY_MS = 24 * 60 * 60 * 1000;

// The browser's time zone at the start of a day ("YYYY-MM-DD"), in minutes, as the
// server wants it (like getTimezoneOffset: Tokyo -540). Measured as local midnight
// minus UTC midnight, not with getTimezoneOffset(): where the clocks skip midnight
// (Santiago, Beirut, Havana) the day starts at 01:00 with the new offset, and the
// difference still gives the start of the day.
// Rounded: for old dates (before about 1850) the browser uses the old local time,
// which is not whole minutes (-558.98 in Tokyo).
const offsetAt = (day: string) =>
    String(Math.round((new Date(`${day}T00:00:00`).getTime() - new Date(`${day}T00:00:00Z`).getTime()) / 60_000));

// "2026-12-24" -> "2026-12-25", counted in UTC so local time changes don't matter.
const nextDayOf = (day: string) =>
    new Date(new Date(`${day}T00:00:00Z`).getTime() + DAY_MS).toISOString().slice(0, 10);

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
            query.set("date", date);
            query.set("offset", offsetAt(date));
            query.set("endOffset", offsetAt(nextDayOf(date)));
        }
        return api.get(`/api/admin/orders?${query}`, z.array(AdminOrderSchema));
    },
};
