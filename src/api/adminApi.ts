import { z } from "zod";
import { ApiError } from "./client";
import { getSessionAccount, waitLikeTheServer } from "./fakeAccounts";
import { localDate, localDateOf } from "../shared/lib/localDate";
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

// An order as the admin API will send it (backend #55).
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

// ---------------------------------------------------------------------------
// FAKE ADMIN API until #59 connects the real one (backend #47).
// Pages and stores call only `adminApi`, so #59 changes this file (and drops ADMIN_ENABLED).
// Try: today and tomorrow have bookings, other days have none; there are 25 orders
// over the last 2 days; and any day before 2020 answers with a server error.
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

const SAMPLE_PRODUCTS = [
    { productName: "Latte", unitPrice: 4.5 },
    { productName: "Espresso", unitPrice: 3 },
    { productName: "Croissant", unitPrice: 3.75 },
    { productName: "Cheesecake", unitPrice: 5.25 },
];
const SAMPLE_NAMES = ["Anna", "Ben", "Chris", "Dana", "Eli"];
const STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"] as const;
const SAMPLE_ORDER_COUNT = 25;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

// 25 orders, one every 2 hours back from now, newest first: enough for 3 pages.
const makeSampleOrders = (): AdminOrder[] =>
    Array.from({ length: SAMPLE_ORDER_COUNT }, (_, i) => {
        const items = [
            { ...SAMPLE_PRODUCTS[i % 4], quantity: (i % 3) + 1 },
            ...(i % 2 === 0 ? [{ ...SAMPLE_PRODUCTS[(i + 1) % 4], quantity: 1 }] : []),
        ];
        const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
        return {
            id: `fake-order-${i}`,
            orderNumber: `CS-${1000 + SAMPLE_ORDER_COUNT - i}`,
            customerName: SAMPLE_NAMES[i % 5],
            phone: `555-01${10 + i}`,
            note: i % 4 === 0 ? "No sugar, please" : null,
            status: STATUSES[i % 4],
            totalPrice: Math.round(total * 100) / 100,
            createdAt: new Date(Date.now() - i * TWO_HOURS_MS).toISOString(),
            items,
        };
    });

// The server checks the role on every request; the pages only hide themselves.
const checkIsAdmin = async () => {
    const account = await getSessionAccount();
    if (!account) throw new ApiError("Please log in", 401);
    if (account.user.role !== "Admin") throw new ApiError("Only the admin can see this", 403);
};

export const adminApi = {
    // GET /api/admin/bookings?date=YYYY-MM-DD: sorted by time, like the real API.
    getBookingsOfDay: async (date: string): Promise<AdminBooking[]> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!ADMIN_ENABLED) throw new ApiError("Admin is not available yet", 503);

        await checkIsAdmin();

        if (!DATE_PATTERN.test(date)) throw new ApiError("Date must be YYYY-MM-DD", 400);
        if (date < FAKE_ERROR_BEFORE) throw new ApiError("Something went wrong on the server", 500);
        return samplesFor(date);
    },

    // GET /api/admin/orders?page=&pageSize=&date=: newest first, like the real API.
    // `date` null means all days.
    getOrders: async (page: number, date: string | null): Promise<AdminOrder[]> => {
        await waitLikeTheServer();
        // Off in the live build; the bundler then drops the fake below.
        if (!ADMIN_ENABLED) throw new ApiError("Admin is not available yet", 503);
        await checkIsAdmin();

        if (date !== null && !DATE_PATTERN.test(date)) throw new ApiError("Date must be YYYY-MM-DD", 400);
        if (date !== null && date < FAKE_ERROR_BEFORE) throw new ApiError("Something went wrong on the server", 500);

        const orders = makeSampleOrders().filter((order) => date === null || localDateOf(order.createdAt) === date);
        const start = (page - 1) * ORDERS_PAGE_SIZE;
        return orders.slice(start, start + ORDERS_PAGE_SIZE);
    },
};
