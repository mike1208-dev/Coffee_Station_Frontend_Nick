import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { LuPhone, LuUser } from "react-icons/lu";
import { authStore } from "../store/authStore";
import { Button } from "../shared/ui/buttons/Button";
import { PasswordInput } from "../shared/ui/inputs/PasswordInput";
import {
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PHONE_MAX_LENGTH,
    USERNAME_MAX_LENGTH,
    USERNAME_MIN_LENGTH,
} from "../shared/data/formLimits";
import { errorFields, type FormField } from "../shared/lib/errorFields";
import { getPathAfterLogin } from "../shared/lib/pathAfterLogin";
import { LOGIN_PATH, loginLinkState } from "../shared/lib/loginLinkState";

const ERROR_ID = "register-error";
const USERNAME_HINT_ID = "register-username-hint";
const PASSWORD_HINT_ID = "register-password-hint";
const PHONE_HINT_ID = "register-phone-hint";
// A new customer usually wants to order next, so without a "from" page they go to the menu.
const PATH_AFTER_REGISTER = "/menu";

export const Register = () => {
    const location = useLocation();
    const user = authStore((state) => state.user);
    const register = authStore((state) => state.register);
    const isRegistering = authStore((state) => state.isRegistering);
    const error = authStore((state) => state.error);
    const clearError = authStore((state) => state.clearError);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");

    // An old error must not greet the user next time they open the page.
    useEffect(() => clearError, [clearError]);

    // Registered (just now), or already logged in before opening this page: move on.
    if (user) {
        return <Navigate to={getPathAfterLogin(user, location.state, PATH_AFTER_REGISTER)} replace />;
    }

    // Only the fields the error is about (for example a taken username) are marked.
    const fields = errorFields(error);
    const isInvalid = (field: FormField) => fields.includes(field);
    // Each input is described by its hint, and also by the error while it is about that input.
    const describedBy = (field: FormField, hintId: string) => (isInvalid(field) ? `${hintId} ${ERROR_ID}` : hintId);

    return (
        <main className="py-24 sm:py-32 px-4 sm:px-6">
            <section className="min-h-[70vh] flex items-center justify-center mt-8 sm:mt-12">
                <div className="w-full max-w-md rounded-[32px] sm:rounded-[40px] shadow-2xl border border-white/20 bg-coffee-900/5 p-6 sm:p-10">
                    <h1 className="text-smTtl sm:text-Ttl font-serif font-bold text-coffee-900 leading-tight mb-2">
                        Create your <span className="text-primary italic">account</span>
                    </h1>
                    <p className="text-coffee-850 mb-6 sm:mb-8">Register to check out and book a table.</p>

                    <form
                        className="space-y-4 sm:space-y-6"
                        onSubmit={async (e) => {
                            e.preventDefault();
                            // On success the store sets the user, and the <Navigate> above moves on.
                            await register(username, password, phone);
                        }}
                    >
                        <div className="space-y-1.5 sm:space-y-2">
                            <label className="booking_form_label" htmlFor="username">Username</label>
                            <div className="relative group">
                                <LuUser className="form_icon" aria-hidden="true" />
                                <input
                                    type="text"
                                    id="username"
                                    value={username}
                                    onChange={(e) => { setUsername(e.target.value); clearError(); }}
                                    required
                                    minLength={USERNAME_MIN_LENGTH}
                                    maxLength={USERNAME_MAX_LENGTH}
                                    autoComplete="username"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    aria-invalid={isInvalid("username") || undefined}
                                    aria-describedby={describedBy("username", USERNAME_HINT_ID)}
                                    className="form_input form_input-icon"
                                />
                            </div>
                            <p id={USERNAME_HINT_ID} className="text-smTxt text-coffee-900">
                                {USERNAME_MIN_LENGTH}–{USERNAME_MAX_LENGTH} characters: English letters, numbers and symbols, no spaces
                            </p>
                        </div>

                        <div className="space-y-1.5 sm:space-y-2">
                            <label className="booking_form_label" htmlFor="password">Password</label>
                            <PasswordInput
                                id="password"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); clearError(); }}
                                required
                                minLength={PASSWORD_MIN_LENGTH}
                                maxLength={PASSWORD_MAX_LENGTH}
                                autoComplete="new-password"
                                aria-invalid={isInvalid("password") || undefined}
                                aria-describedby={describedBy("password", PASSWORD_HINT_ID)}
                            />
                            <p id={PASSWORD_HINT_ID} className="text-smTxt text-coffee-900">
                                At least {PASSWORD_MIN_LENGTH} characters
                            </p>
                        </div>

                        <div className="space-y-1.5 sm:space-y-2">
                            <label className="booking_form_label" htmlFor="phone">Phone</label>
                            <div className="relative group">
                                <LuPhone className="form_icon" aria-hidden="true" />
                                <input
                                    type="tel"
                                    id="phone"
                                    value={phone}
                                    onChange={(e) => { setPhone(e.target.value); clearError(); }}
                                    required
                                    maxLength={PHONE_MAX_LENGTH}
                                    autoComplete="tel"
                                    aria-invalid={isInvalid("phone") || undefined}
                                    aria-describedby={describedBy("phone", PHONE_HINT_ID)}
                                    className="form_input form_input-icon"
                                />
                            </div>
                            <p id={PHONE_HINT_ID} className="text-smTxt text-coffee-900">
                                For your orders and bookings
                            </p>
                        </div>

                        {/* role="alert": a screen reader reads the error out as soon as it shows. */}
                        {error && <p id={ERROR_ID} role="alert" className="text-error text-smTxt font-medium">{error}</p>}

                        <Button
                            content={isRegistering ? "Creating account..." : "Create account"}
                            className="mdRound_dark_btn-bigSize"
                            type="submit"
                            disabled={isRegistering}
                        />
                    </form>

                    <p className="mt-6 text-smTxt text-coffee-900 text-center">
                        Already have an account?{" "}
                        {/* Keeps the page the user came from, so login sends them back there too. */}
                        <Link to={LOGIN_PATH} state={loginLinkState(location)} className="font-bold underline">Log in</Link>
                    </p>
                </div>
            </section>
        </main>
    );
};
