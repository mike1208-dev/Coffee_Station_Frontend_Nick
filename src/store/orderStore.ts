import { create } from "zustand";
import { api } from "../api/client";
import { cartStore } from "./cartStore";

// Only the response fields the UI shows.
export interface PlacedOrder {
    orderNumber: string;
    totalPrice: number;
}

type orderStoreType = {
    isSubmitting: boolean;
    error: string | null;
    lastOrder: PlacedOrder | null;
    placeOrder: (customerName: string, phone: string) => Promise<void>;
    reset: () => void;
};

export const orderStore = create<orderStoreType>((set, get) => ({
    isSubmitting: false,
    error: null,
    lastOrder: null,

    placeOrder: async (customerName, phone) => {
        // A second click while the first request runs does nothing.
        if (get().isSubmitting) return;

        // Send only ids and amounts. The backend sets the prices.
        const items = cartStore.getState().cartProducts.map((p) => ({
            productId: p.id,
            quantity: p.amount,
        }));

        set({ isSubmitting: true, error: null });
        try {
            const order = await api.post<PlacedOrder>("/api/orders", { customerName, phone, items });
            cartStore.getState().clearCart();
            set({
                lastOrder: { orderNumber: order.orderNumber, totalPrice: order.totalPrice },
                isSubmitting: false,
            });
        } catch (err) {
            // Keep the cart so the customer can try again.
            const message = err instanceof Error ? err.message : "Something went wrong";
            set({ error: message, isSubmitting: false });
        }
    },

    // Clears the success view or the error, for example when the cart closes.
    reset: () => {
        set({ error: null, lastOrder: null });
    },
}));
