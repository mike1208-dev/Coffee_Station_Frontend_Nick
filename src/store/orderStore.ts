import { create } from "zustand";
import { api } from "../api/client";
import { cartStore } from "./cartStore";
import { z } from "zod";
import { getErrorMessage } from "../shared/lib/getErrorMessage";

// Only the response fields the UI shows.
const PlacedOrderSchema = z.object({
    orderNumber: z.string(),
    totalPrice: z.number(),
});

export type PlacedOrder = z.infer<typeof PlacedOrderSchema>;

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
            const order = await api.post("/api/orders", { customerName, phone, items }, PlacedOrderSchema);
            cartStore.getState().clearCart();
            set({
                lastOrder: { orderNumber: order.orderNumber, totalPrice: order.totalPrice },
                isSubmitting: false,
            });
        } catch (err) {
            // Keep the cart so the customer can try again.
            const message = getErrorMessage(err);
            set({ error: message, isSubmitting: false });
        }
    },

    // Clears the success view or the error, for example when the cart closes.
    reset: () => {
        set({ error: null, lastOrder: null });
    },
}));
