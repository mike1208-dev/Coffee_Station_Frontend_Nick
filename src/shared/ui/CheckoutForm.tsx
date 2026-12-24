import { orderStore } from "../../store/orderStore";
import { authStore } from "../../store/authStore";
import { Button } from "./buttons/Button";
import { useSendToLogin } from "../lib/useSendToLogin";

// The name and phone come from the logged-in account, so there is nothing to fill in.
// Logged out, the button goes to login; the cart is kept and the user comes back here.
// `onLeave` closes the cart before going to the login page.
export const CheckoutForm = ({ onLeave }: { onLeave: () => void }) => {
    const user = authStore((state) => state.user);
    const isCheckingSession = authStore((state) => state.isCheckingSession);
    const isSubmitting = orderStore((state) => state.isSubmitting);
    const error = orderStore((state) => state.error);
    const placeOrder = orderStore((state) => state.placeOrder);
    const sendToLogin = useSendToLogin();

    const goToLogin = () => {
        onLeave();
        sendToLogin();
    };

    // While we ask who is logged in, a neutral text (the button is disabled meanwhile).
    const buttonText = isSubmitting ? "Placing order..." : user || isCheckingSession ? "Checkout" : "Log in to check out";

    return (
        <form
            className="space-y-3"
            onSubmit={async (e) => {
                e.preventDefault();
                if (!user) {
                    goToLogin();
                    return;
                }
                // The session ended during the order: log in again, the cart stays.
                if ((await placeOrder()) === "login") goToLogin();
            }}
        >
            {/* Nothing while we ask the server who is logged in. */}
            {!isCheckingSession && (
                <p className="text-smTxt text-coffee-900">
                    {user ? (
                        <>Ordering as <span className="font-bold break-all">{user.username}</span>, with the phone number on your account.</>
                    ) : (
                        "Log in to check out. Your cart stays here."
                    )}
                </p>
            )}
            {/* role="alert": a screen reader reads the error out as soon as it shows. */}
            {error && <p role="alert" className="text-error text-smTxt font-medium">{error}</p>}
            <Button
                type="submit"
                content={buttonText}
                className="mdRound_dark_btn-bigSize"
                // Until the server answers, we can't tell if this is Checkout or Log in.
                disabled={isSubmitting || isCheckingSession}
            />
        </form>
    );
};
