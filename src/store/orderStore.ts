import { create } from "zustand";
import { api, ApiError } from "../api/client";
import { authStore } from "./authStore";
import { cartStore } from "./cartStore";
import { z } from "zod";
import { getErrorMessage } from "../shared/lib/getErrorMessage";

// Only the response fields the UI shows.
const PlacedOrderSchema = z.object({
    orderNumber: z.string(),
    totalPrice: z.number(),
});

export type PlacedOrder = z.infer<typeof PlacedOrderSchema>;

// "login": the session ended (401), so the form sends the user to login; the cart stays.
export type SubmitResult = "done" | "failed" | "login";

type orderStoreType = {
    isSubmitting: boolean;
    error: string | null;
    lastOrder: PlacedOrder | null;
    placeOrder: () => Promise<SubmitResult>;
    reset: () => void;
};

export const orderStore = create<orderStoreType>((set, get) => ({
    isSubmitting: false,
    error: null,
    lastOrder: null,

    // The name and phone come from the logged-in account (the server copies them).
    placeOrder: async () => {
        // A second click while the first request runs does nothing.
        if (get().isSubmitting) return "failed";

        // Send only ids and amounts. The backend sets the prices.
        const items = cartStore.getState().cartProducts.map((p) => ({
            productId: p.id,
            quantity: p.amount,
        }));

        set({ isSubmitting: true, error: null });
        try {
            const order = await api.post("/api/orders", { items }, PlacedOrderSchema);
            cartStore.getState().clearCart();
            set({
                lastOrder: { orderNumber: order.orderNumber, totalPrice: order.totalPrice },
                isSubmitting: false,
            });
            return "done";
        } catch (err) {
            // Keep the cart so the customer can try again (after logging in, for a 401).
            if (err instanceof ApiError && err.status === 401) {
                authStore.setState({ user: null });
                set({ isSubmitting: false });
                return "login";
            }
            set({ error: getErrorMessage(err), isSubmitting: false });
            return "failed";
        }
    },

    // Clears the success view or the error, for example when the cart closes.
    reset: () => {
        set({ error: null, lastOrder: null });
    },
}));
