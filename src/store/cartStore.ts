import { create } from "zustand";
import { z } from "zod";
import { productsStore } from "./productsStore";
import { loadFromSession, saveToSession } from "../shared/lib/sessionSave";

// The backend accepts at most 20 of one product per order.
const MAX_PER_PRODUCT = 20;

// The cart is kept for this tab, so it survives the trip to the login page and a reload.
// The prices here are only for showing: the backend sets the real ones.
const CART_KEY = "coffee-station-cart";

const CartProductSchema = z.object({
    id: z.string(),
    name: z.string(),
    price: z.number().nonnegative(),
    image: z.string(),
    amount: z.number().int().min(1).max(MAX_PER_PRODUCT),
});

type cartProductsType = z.infer<typeof CartProductSchema>;

type cartStoreType = {
    cartProducts: cartProductsType[];
    addToCart: (id : string) => void;
    increase: (id: string, x: number) => void;
    removeItem: (id: string) => void;
    clearCart: () => void;
};

export const cartStore = create<cartStoreType>((set, get) => ({

    // A saved cart that is broken or has an old shape is dropped.
    cartProducts: loadFromSession(CART_KEY, z.array(CartProductSchema)) ?? [],

    increase: (id, x) => {
        const item = get().cartProducts.find((p) => p.id === id);
        if (!item) return;
        if (item.amount + x > MAX_PER_PRODUCT) return;

        if (item.amount + x <= 0) {
            get().removeItem(id);
            return;
        }

        set((state) => ({
            cartProducts: state.cartProducts.map((p) => {
                return p.id === id ? { ...p, amount: p.amount + x } : p
            }
            ),
        }));
    },

    addToCart: (id) => {
        const product = productsStore.getState().products.find((p) => p.id === id);
        if (!product) return;

        const exists = get().cartProducts.some((p) => p.id === id);
        if (exists) {
            get().increase(id, 1);
            return;
        }

        set((state) => ({
            cartProducts: [
                ...state.cartProducts,
                { id: product.id, name: product.name, price: product.price, image: product.imageUrl, amount: 1 },
            ],
        }));
    },

    removeItem: (id) => {
        set((state) => ({
            cartProducts: state.cartProducts.filter((p) => p.id !== id),
        }));
    },

    clearCart: () => {
        set({ cartProducts: [] });
    },
}));

// A saved cart can be old. When the menu loads (App.tsx loads it on every page), take
// each product's current name, price and image, and drop products that are no longer
// on the menu. Otherwise the cart could show an old total or send an id the server
// refuses. The menu is loaded whole, not by category, so nothing on it is dropped by mistake.
productsStore.subscribe((state, previous) => {
    if (state.products === previous.products || state.products.length === 0) return;
    const current = cartStore.getState().cartProducts.flatMap((item) => {
        const product = state.products.find((p) => p.id === item.id);
        return product ? [{ ...item, name: product.name, price: product.price, image: product.imageUrl }] : [];
    });
    cartStore.setState({ cartProducts: current });
});

// Save every change.
cartStore.subscribe((state) => {
    saveToSession(CART_KEY, state.cartProducts);
});

// Totals are calculated from the items every time, so they can never get out of sync.
// Prices are added in cents, because decimals like 0.1 + 0.2 are not exact in JavaScript.
export const selectTotalPrice = (state: cartStoreType) =>
    state.cartProducts.reduce((sum, p) => sum + Math.round(p.price * 100) * p.amount, 0) / 100;

export const selectTotalNum = (state: cartStoreType) =>
    state.cartProducts.reduce((sum, p) => sum + p.amount, 0);