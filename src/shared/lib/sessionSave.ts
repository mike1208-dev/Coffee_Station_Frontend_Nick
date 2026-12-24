import type { ZodType } from "zod";

// Keeps a value for this tab only (sessionStorage), so the cart and a half-filled
// booking form survive the trip to the login page and a reload, but not closing the tab.
// Storage can be full or blocked (private mode); then nothing is kept and nothing breaks.

// The saved value, or null when there is none, or when it is broken or has an old shape.
export const loadFromSession = <T>(key: string, schema: ZodType<T>): T | null => {
    try {
        const raw = sessionStorage.getItem(key);
        if (raw === null) return null;
        const parsed = schema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : null;
    } catch {
        return null;
    }
};

export const saveToSession = (key: string, value: unknown) => {
    try {
        sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Not kept: the page still works, the value is just lost on a reload.
    }
};

export const removeFromSession = (key: string) => {
    try {
        sessionStorage.removeItem(key);
    } catch {
        // Nothing to do.
    }
};
