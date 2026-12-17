// These limits match the backend rules (orders.schema.ts, bookings.schema.ts and users.schema.ts).
// If the backend changes one, change it here too.
export const NAME_MAX_LENGTH = 100;
export const PHONE_MAX_LENGTH = 30;
export const NOTE_MAX_LENGTH = 500;
export const MAX_GUESTS = 10;
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
// Letters, numbers and "_". The backend lowercases the username, so capitals are fine here.
export const USERNAME_PATTERN = "[A-Za-z0-9_]+";
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;
