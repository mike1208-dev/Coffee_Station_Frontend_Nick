import { create } from "zustand";
import { productsStore } from "./productsStore";

// The backend accepts at most 20 of one product per order.
const MAX_PER_PRODUCT = 20;

interface cartProductsType {
    id: string;
    name: string;
    price: number;
    image: string;
    amount: number;
}

type cartStoreType = {
    cartProducts: cartProductsType[];
    addToCart: (id : string) => void;
    increase: (id: string, x: number) => void;
    removeItem: (id: string) => void;
    clearCart: () => void;
};

export const cartStore = create<cartStoreType>((set, get) => ({

    cartProducts: [],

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

// Totals are calculated from the items every time, so they can never get out of sync.
// Prices are added in cents, because decimals like 0.1 + 0.2 are not exact in JavaScript.
export const selectTotalPrice = (state: cartStoreType) =>
    state.cartProducts.reduce((sum, p) => sum + Math.round(p.price * 100) * p.amount, 0) / 100;

export const selectTotalNum = (state: cartStoreType) =>
    state.cartProducts.reduce((sum, p) => sum + p.amount, 0);