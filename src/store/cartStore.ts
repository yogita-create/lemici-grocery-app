import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types/product';

export type CartItem = {
    id: number;
    name: string;
    price: number; // the cart never holds a null price
    image: string | null;
    qty: number;
};

type CartState = {
    items: CartItem[];
    addItem: (p: Product) => void;
    increase: (id: number) => void;
    decrease: (id: number) => void; // at qty 1 it removes the item
    removeItem: (id: number) => void;
    clear: () => void;
};

// If storage fails, the app keeps working in memory. It never crashes.
const safeStorage: StateStorage = {
    getItem: async (name) => {
        try {
            return await AsyncStorage.getItem(name);
        } catch {
            return null;
        }
    },
    setItem: async (name, value) => {
        try {
            await AsyncStorage.setItem(name, value);
        } catch (e) {
            console.warn('Cart save failed', e);
        }
    },
    removeItem: async (name) => {
        try {
            await AsyncStorage.removeItem(name);
        } catch {
            // ignore
        }
    },
};

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            items: [],

            addItem: (p) => {
                if (p.price === null) return; // cannot buy a product without a price
                set((state) => {
                    const exists = state.items.find((i) => i.id === p.id);
                    if (exists) {
                        return {
                            items: state.items.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i)),
                        };
                    }
                    return {
                        items: [
                            ...state.items,
                            { id: p.id, name: p.name, price: p.price as number, image: p.image, qty: 1 },
                        ],
                    };
                });
            },

            increase: (id) =>
                set((s) => ({
                    items: s.items.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)),
                })),

            decrease: (id) =>
                set((s) => ({
                    items: s.items.flatMap((i) =>
                        i.id !== id ? [i] : i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : []
                    ),
                })),

            removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

            clear: () => set({ items: [] }),
        }),
        {
            name: 'cart-storage',
            storage: createJSONStorage(() => safeStorage),
            partialize: (state) => ({ items: state.items }), // save only data, not functions
            // Ignore bad saved data (corrupted or old format), so it cannot cause a crash or NaN
            merge: (saved: any, current) => ({
                ...current,
                items: Array.isArray(saved?.items)
                    ? saved.items.filter(
                        (i: any) =>
                            typeof i?.id === 'number' &&
                            typeof i?.price === 'number' &&
                            Number.isFinite(i?.price) &&
                            Number.isFinite(i?.qty) &&
                            i.qty > 0
                    )
                    : [],
            }),
        }
    )
);

// The total is calculated, not stored, so it can never go out of sync with the items.
export const selectTotal = (s: CartState) =>
    s.items.reduce((sum, i) => sum + i.price * i.qty, 0);

export const selectCount = (s: CartState) => s.items.reduce((sum, i) => sum + i.qty, 0);