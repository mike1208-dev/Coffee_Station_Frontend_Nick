export type FormField = "username" | "password" | "phone";

// The fields an error from the login or register API is about, so the form marks only those.
// The server sends only a message, so the field is read from how the message starts
// ("Username must be...", "This username is already taken", "Phone number is required").
// Other errors (too many tries, no connection) are about no field.
export const errorFields = (message: string | null): FormField[] => {
    if (!message) return [];
    // Login gives the same message for both on purpose, so both are marked.
    if (message === "Wrong username or password") return ["username", "password"];

    const text = message.toLowerCase();
    if (text.startsWith("username") || text.startsWith("this username")) return ["username"];
    if (text.startsWith("password")) return ["password"];
    if (text.startsWith("phone")) return ["phone"];
    return [];
};
