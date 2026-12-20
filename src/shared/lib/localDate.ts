const pad = (n: number) => String(n).padStart(2, "0");

const toDateString = (day: Date) => `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;

// "YYYY-MM-DD" of today + `days`, in the visitor's own time zone
// (toISOString() would use UTC and can give yesterday or tomorrow).
export const localDate = (days = 0) => {
    const day = new Date();
    day.setDate(day.getDate() + days);
    return toDateString(day);
};

// "2026-12-18" + 1 -> "2026-12-19", across months and years.
export const addDays = (date: string, days: number) => {
    const [year, month, dayOfMonth] = date.split("-").map(Number);
    return toDateString(new Date(year, month - 1, dayOfMonth + days));
};

// The local "YYYY-MM-DD" of a time from the server, such as "2026-12-18T09:30:00.000Z".
export const localDateOf = (isoTime: string) => toDateString(new Date(isoTime));
