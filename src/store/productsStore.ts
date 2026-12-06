import { create } from "zustand";
import { api } from "../api/client.ts";
import { z } from "zod";
import { getErrorMessage } from "../shared/lib/getErrorMessage";

// The menu categories, in the order the tabs show them.
export const CATEGORIES = ["Coffee", "Tea", "Breakfast", "Desserts", "Combos"] as const;

const ProductSchema = z.object({
    id: z.string(),
    name: z.string(),
    category: z.enum(CATEGORIES),
    description: z.string(),
    price: z.number(),
    imageUrl: z.string(),
    rating: z.number(),
});

export type Product = z.infer<typeof ProductSchema>;

type productsStoreType = {
    products: Product[];
    isLoading: boolean;
    error: string | null;
    loadProducts: () => Promise<void>;
};

export const productsStore = create<productsStoreType>((set, get) => ({
    products: [],
    isLoading: false,
    error: null,

    loadProducts: async () => {
        // Skip when already loading or loaded (StrictMode runs effects twice in dev).
        if (get().isLoading || get().products.length > 0) return;

        set({ isLoading: true, error: null });
        try {
            const products = await api.get("/api/products", z.array(ProductSchema));
            set({ products, isLoading: false });
        } catch (err) {
            const message = getErrorMessage(err);
            set({ error: message, isLoading: false });
        }
    },
}));
