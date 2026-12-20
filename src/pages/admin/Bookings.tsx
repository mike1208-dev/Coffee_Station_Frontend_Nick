import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { AdminBooking } from "../../api/adminApi";
import { authStore } from "../../store/authStore";
import { adminStore } from "../../store/adminStore";
import { BookingTimeSchema } from "../../store/bookingStore";
import { LOGIN_PATH } from "../../shared/lib/loginLinkState";
import { addDays, localDate } from "../../shared/lib/localDate";

const ADMIN_PATH = "/admin";
const DAY_BUTTON_CLASS = "mdRound_light_btn-time px-4";

// Only for the admin. Hiding the page is only for comfort: the server checks the role
// on every request (backend #47), so a customer gets no bookings even if they open it.
export const AdminBookings = () => {
    const user = authStore((state) => state.user);
    const isCheckingSession = authStore((state) => state.isCheckingSession);
    const [date, setDate] = useState(localDate);

    if (isCheckingSession) {
        return <AdminShell><p className="text-coffee-900">Loading...</p></AdminShell>;
    }
    if (!user) {
        return <Navigate to={LOGIN_PATH} state={{ from: ADMIN_PATH }} replace />;
    }
    if (user.role !== "Admin") {
        return <Navigate to="/" replace />;
    }

    return (
        <AdminShell>
            <h1 className="text-smTtl sm:text-Ttl font-serif font-bold text-coffee-900 leading-tight mb-6">Bookings</h1>

            <div className="flex flex-wrap items-end gap-3 mb-6">
                <div className="space-y-1.5 grow sm:grow-0">
                    <label className="booking_form_label" htmlFor="booking-day">Day</label>
                    <input
                        type="date"
                        id="booking-day"
                        value={date}
                        // An emptied field keeps the last day instead of asking for "".
                        onChange={(e) => { if (e.target.value) setDate(e.target.value); }}
                        required
                        className="form_input py-3 px-4"
                    />
                </div>
                <button type="button" className={DAY_BUTTON_CLASS} onClick={() => setDate(addDays(date, -1))}>Previous day</button>
                <button type="button" className={DAY_BUTTON_CLASS} onClick={() => setDate(localDate())}>Today</button>
                <button type="button" className={DAY_BUTTON_CLASS} onClick={() => setDate(addDays(date, 1))}>Next day</button>
            </div>

            <BookingsOfDay date={date} />
        </AdminShell>
    );
};

const AdminShell = ({ children }: { children: ReactNode }) => (
    <main className="py-24 sm:py-32 px-4 sm:px-6">
        <section className="max-w-3xl mx-auto mt-8 sm:mt-12 rounded-[32px] sm:rounded-[40px] shadow-2xl border border-white/20 bg-coffee-900/5 p-6 sm:p-10">
            {children}
        </section>
    </main>
);

const BookingsOfDay = ({ date }: { date: string }) => {
    const bookings = adminStore((state) => state.bookings);
    const isLoading = adminStore((state) => state.isLoading);
    const error = adminStore((state) => state.error);
    const loadBookings = adminStore((state) => state.loadBookings);

    useEffect(() => {
        void loadBookings(date);
    }, [date, loadBookings]);

    if (isLoading) return <p role="status" className="text-coffee-900">Loading bookings...</p>;
    if (error) return <p role="alert" className="text-terracotta font-medium">{error}</p>;
    if (bookings.length === 0) return <p role="status" className="text-coffee-900">No bookings for this day.</p>;

    const guests = bookings.reduce((sum, booking) => sum + booking.guestCount, 0);

    return (
        <>
            <p role="status" className="text-coffee-900 font-bold mb-6">
                {bookings.length} {bookings.length === 1 ? "booking" : "bookings"} · {guests} {guests === 1 ? "guest" : "guests"}
            </p>
            {BookingTimeSchema.options.map((time) => {
                const ofTime = bookings.filter((booking) => booking.time === time);
                return ofTime.length > 0 && (
                    <section key={time} className="mb-6" aria-labelledby={`time-${time}`}>
                        <h2 id={`time-${time}`} className="font-serif font-bold text-coffee-900 text-mdTxt mb-3">{time}</h2>
                        <ul className="space-y-3">
                            {ofTime.map((booking) => <BookingCard key={booking.id} booking={booking} />)}
                        </ul>
                    </section>
                );
            })}
        </>
    );
};

const BookingCard = ({ booking }: { booking: AdminBooking }) => (
    <li className="rounded-2xl bg-white/40 border border-white/40 p-4 text-coffee-900">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <span className="font-bold break-all">{booking.name}</span>
            <span>{booking.guestCount} {booking.guestCount === 1 ? "guest" : "guests"}</span>
        </div>
        <a href={`tel:${booking.phone}`} className="underline whitespace-nowrap">{booking.phone}</a>
        {booking.note && <p className="mt-2 text-smTxt break-words">Note: {booking.note}</p>}
    </li>
);
