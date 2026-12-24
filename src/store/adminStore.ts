import { create } from "zustand";
import { ApiError } from "../api/client";
import { adminApi, type AdminBooking, type AdminOrder } from "../api/adminApi";
import { getErrorMessage } from "../shared/lib/getErrorMessage";
import { authStore } from "./authStore";

// The bookings of one day, for the admin page.
type adminStoreType = {
    date: string | null;
    bookings: AdminBooking[];
    isLoading: boolean;
    error: string | null;
    loadBookings: (date: string) => Promise<void>;
    orders: AdminOrder[];
    ordersPage: number;
    ordersDate: string | null; // null = all days
    isLoadingOrders: boolean;
    ordersError: string | null;
    loadOrders: (page: number, date: string | null) => Promise<void>;
};

// 401: the session ended, so the site shows the user as logged out and the page
// sends them to login. 403: the user is no longer the admin, so the site asks again
// who is logged in and the page sends them home.
const handleAuthError = (err: unknown) => {
    if (!(err instanceof ApiError)) return;
    if (err.status === 401) authStore.setState({ user: null });
    if (err.status === 403) void authStore.getState().checkSession();
};

export const adminStore = create<adminStoreType>((set, get) => ({
    date: null,
    bookings: [],
    isLoading: false,
    error: null,
    orders: [],
    ordersPage: 1,
    ordersDate: null,
    isLoadingOrders: false,
    ordersError: null,

    loadBookings: async (date) => {
        set({ date, bookings: [], isLoading: true, error: null });
        try {
            const bookings = await adminApi.getBookingsOfDay(date);
            // The admin may have picked another day meanwhile: keep only the newest answer.
            if (get().date !== date) return;
            set({ bookings, isLoading: false });
        } catch (err) {
            if (get().date !== date) return;
            handleAuthError(err);
            set({ error: getErrorMessage(err), isLoading: false });
        }
    },

    loadOrders: async (page, date) => {
        // The old list stays while loading (the page hides it), so the page buttons stay enabled.
        set({ ordersPage: page, ordersDate: date, isLoadingOrders: true, ordersError: null });
        // The admin may click another page or day meanwhile: keep only the newest answer.
        const isStillWanted = () => get().ordersPage === page && get().ordersDate === date;
        try {
            const orders = await adminApi.getOrders(page, date);
            if (!isStillWanted()) return;
            set({ orders, isLoadingOrders: false });
        } catch (err) {
            if (!isStillWanted()) return;
            handleAuthError(err);
            set({ orders: [], ordersError: getErrorMessage(err), isLoadingOrders: false });
        }
    },
}));
