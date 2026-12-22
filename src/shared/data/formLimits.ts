// These limits match the backend rules (orders.schema.ts, bookings.schema.ts and users.schema.ts).
// If the backend changes one, change it here too.
export const NAME_MAX_LENGTH = 100;
export const PHONE_MAX_LENGTH = 30;
export const NOTE_MAX_LENGTH = 500;
export const MAX_GUESTS = 10;
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
// Usernames: any visible keyboard character, no spaces (checked in authApi.ts).
export const PASSWORD_MIN_LENGTH = 4;
export const PASSWORD_MAX_LENGTH = 128;
