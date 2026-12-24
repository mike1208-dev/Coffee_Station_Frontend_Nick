import { LuSparkles, LuClock4, LuCalendar, LuCheck } from "react-icons/lu";
import { z } from "zod";
import { bookingStore, BookingTimeSchema, type BookingTime } from "../../../store/bookingStore";
import { authStore } from "../../../store/authStore";
import { IconBadge } from "../badges/IconBadge";
import { Button } from "../buttons/Button";
import { useEffect, useState } from "react";
import { cafeInfo } from "../../data/cafeInfo";
import { MAX_GUESTS, NOTE_MAX_LENGTH } from "../../data/formLimits";
import { localDate } from "../../lib/localDate";
import { loadFromSession, removeFromSession, saveToSession } from "../../lib/sessionSave";
import { useSendToLogin } from "../../lib/useSendToLogin";

// The value goes to the backend, the label is what the customer sees.
const TIMES: { value: BookingTime; label: string }[] = [
    { value: "Morning", label: "09:00 AM" },
    { value: "Afternoon", label: "01:00 PM" },
    { value: "Evening", label: "06:00 PM" },
];

// No name or phone: the server copies them from the logged-in account.
// A half-filled form is kept for this tab, so it survives the trip to the login page.
const DRAFT_KEY = "coffee-station-booking-draft";

const DraftSchema = z.object({
    date: z.string(),
    guestCount: z.number().int().min(1).max(MAX_GUESTS),
    time: BookingTimeSchema,
    note: z.string().max(NOTE_MAX_LENGTH),
});

type Draft = z.infer<typeof DraftSchema>;

const emptyForm: Draft = { date: "", guestCount: 2, time: "Morning", note: "" };

export const BookingForm = () => {
    const createBooking = bookingStore((state) => state.createBooking);
    const resetBooking = bookingStore((state) => state.reset);
    const error = bookingStore((state) => state.error);
    const savedBooking = bookingStore((state) => state.savedBooking);
    const isSubmitting = bookingStore((state) => state.isSubmitting);
    const user = authStore((state) => state.user);
    const isCheckingSession = authStore((state) => state.isCheckingSession);
    const sendToLogin = useSendToLogin();
    useEffect(() => resetBooking, [resetBooking]);
    // The success view shows only after the backend saved the booking.
    const isFormVisible = savedBooking === null;
    const [formData, setFormData] = useState<Draft>(() => loadFromSession(DRAFT_KEY, DraftSchema) ?? emptyForm);
    useEffect(() => {
        saveToSession(DRAFT_KEY, formData);
    }, [formData]);

    const startAgain = () => {
        setFormData(emptyForm);
        removeFromSession(DRAFT_KEY);
    };

    // While we ask who is logged in, a neutral text (the button is disabled meanwhile).
    const buttonText = isSubmitting ? "Reserving..." : user || isCheckingSession ? "Confirm Reservation" : "Log in to reserve";

    return (
        <section className="min-h-screen relative overflow-hidden flex items-center justify-center mt-8 sm:mt-12">

            <div className="container mx-auto max-w-6xl relative z-10">

                <div className="rounded-[32px] sm:rounded-[40px] overflow-hidden shadow-2xl grid lg:grid-cols-2 min-h-0 sm:min-h-[600px] border border-white/20 relative">
                
                    <div className="relative p-8 sm:p-12 flex flex-col justify-between overflow-hidden bg-coffee-900/5">
                        <div className="relative z-10">
                            <IconBadge content="Premium Experience" className="flRound_light_badge-icon" icon={LuSparkles}/>
                            <h1 className="text-smTtl sm:text-Ttl md:text-mdTtl lg:text-bgTtl font-serif font-bold text-coffee-900 leading-tight mb-3 sm:mb-4">
                                Reserve Your <br />
                                <span className="text-primary italic">Moment</span>
                            </h1>
                            <p className="sm:text-mdTxt text-coffee-850 max-w-sm sm:max-w-md pb-6">Secure the best spot in the house. Whether for a quiet coffee or a lively brunch, we're ready for you.</p>
                        </div>
                        <div className="flex items-center gap-3 sm:gap-4 text-coffee-900 font-medium bg-white/30 p-3 sm:p-4 rounded-xl sm:rounded-2xl backdrop-blur-sm border border-white/10">
                            <p className="w-8 h-8 sm:w-10 sm:h-10 bg-white/50 rounded-full flex items-center justify-center text-bgTxt text-coffee-900">
                                <LuClock4 />
                            </p>
                            <div>
                                <p className="text-sm1Txt sm:text-smTxt text-coffee-600 uppercase font-bold tracking-wider">Opening Hours</p>
                                <p className="text-smTxt sm:text-base">{cafeInfo.hours}</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 sm:p-8 md:p-12 bg-white/5 lg:bg-transparent relative border-t lg:border-t-0 border-white/10">

                        <form className={`${isFormVisible ? "" : "hidden"} space-y-4 sm:space-y-6 h-full flex flex-col justify-center`}
                            onSubmit={async (e) => {
                                e.preventDefault();
                                // Logged out: log in first; the form is kept and the user comes back.
                                if (!user) {
                                    sendToLogin();
                                    return;
                                }
                                const note = formData.note.trim();
                                const result = await createBooking({
                                    date: formData.date,
                                    time: formData.time,
                                    guestCount: formData.guestCount,
                                    note: note || undefined,
                                });
                                // Saved: the next booking starts empty. The session ended: log in again.
                                if (result === "done") startAgain();
                                if (result === "login") sendToLogin();
                            }}
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5 sm:space-y-2">
                                    <label className="booking_form_label" htmlFor="date">Date</label>
                                    <div className="relative group">
                                        <LuCalendar className="form_icon" />
                                        <input 
                                            type="date" 
                                            value={formData.date}
                                            min={localDate()}
                                            id="date"
                                            onChange={(e) => {setFormData({...formData, date: e.target.value})}}
                                            required
                                            className="form_input form_input-icon"/>
                                    </div>
                                </div>
                                <div className="space-y-1.5 sm:space-y-2">
                                    <label className="booking_form_label" htmlFor="guests">Guests</label>
                                    <select
                                        onChange={(e) => {setFormData({...formData, guestCount: Number(e.target.value)})}}
                                        value={formData.guestCount}
                                        className="form_input py-4 px-4 cursor-pointer"
                                        id="guests"
                                    >
                                        {Array.from({ length: MAX_GUESTS }, (_, i) => i + 1).map((n) => (
                                            <option key={n} value={n}>{n} {n === 1 ? "Person" : "People"}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="booking_form_label" htmlFor="time">Preferred Time</label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3" id="time">
                                    {TIMES.map((item) => {
                                        return (
                                            <Button
                                                content={item.label}
                                                className={formData.time === item.value ? "mdRound_dark_btn-time" : "mdRound_light_btn-time"}
                                                onClick={() => {setFormData({...formData, time: item.value});}}
                                                type="button"
                                                key={item.value}
                                            />
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="space-y-1.5 sm:space-y-2">
                                <label className="booking_form_label" htmlFor="note">Note (optional)</label>
                                <textarea
                                    id="note"
                                    placeholder="Allergies, a high chair, a birthday..."
                                    value={formData.note}
                                    onChange={(e) => {setFormData({...formData, note: e.target.value})}}
                                    maxLength={NOTE_MAX_LENGTH}
                                    rows={2}
                                    className="form_input py-3 px-4 text-smTxt sm:text-base resize-none"/>
                            </div>

                            {/* Nothing while we ask the server who is logged in. */}
                            {!isCheckingSession && (
                                <p className="text-smTxt text-coffee-900">
                                    {user ? (
                                        <>Booking as <span className="font-bold break-all">{user.username}</span>, with the phone number on your account.</>
                                    ) : (
                                        "Log in to reserve. What you filled in stays here."
                                    )}
                                </p>
                            )}

                            {/* role="alert": a screen reader reads the error out as soon as it shows. */}
                            {error && <p role="alert" className="text-error text-smTxt font-medium">{error}</p>}

                            <Button
                                content={buttonText}
                                className="mdRound_dark_btn-bigSize"
                                type="submit"
                                // Until the server answers, we can't tell if this is Confirm or Log in.
                                disabled={isSubmitting || isCheckingSession}
                            />
                        </form>

                        <div className={`${isFormVisible ? "hidden" : ""} h-full flex flex-col items-center justify-center text-center space-y-4 sm:space-y-6 py-10 sm:py-0`}>
                            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-500 rounded-full flex items-center justify-center text-mdTtl text-white shadow-lg shadow-green-500/30">
                                <LuCheck className="w-12 h-12"/>
                            </div>
                            <div>
                                <h2 className="text-lgTxt sm:text-smTtl font-serif font-bold text-coffee-900 mb-2">Table Reserved!</h2>
                                {savedBooking && (
                                    <p className="text-coffee-850 text-smTxt sm:text-base">
                                        {savedBooking.name}, {savedBooking.guestCount} {savedBooking.guestCount === 1 ? "person" : "people"}
                                        <br />
                                        {savedBooking.date.slice(0, 10)} at {TIMES.find((t) => t.value === savedBooking.time)?.label}
                                    </p>
                                )}
                            </div>
                            <Button content="Book Another Table" className="flRound_dark_btn mt-6" onClick={() => {startAgain(); resetBooking();}}/>
                        </div>
                        
                    </div>


                </div>
            </div>
        </section>
    );
}