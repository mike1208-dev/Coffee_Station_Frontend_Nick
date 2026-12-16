import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LuLock, LuUser } from "react-icons/lu";
import { z } from "zod";
import type { AuthUser } from "../api/authApi";
import { authStore } from "../store/authStore";
import { Button } from "../shared/ui/buttons/Button";
import { cafeInfo } from "../shared/data/cafeInfo";
import { PASSWORD_MAX_LENGTH, USERNAME_MAX_LENGTH } from "../shared/data/formLimits";

const ADMIN_PATH = "/admin";
const ERROR_ID = "login-error";

// Pages that send the user here pass { from: "/the/page" } in the link's state.
const FromStateSchema = z.object({ from: z.string() });

// Only a path on this site: "//other-site.com" would leave it.
const isPathOnThisSite = (path: string) => path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");

// The admin goes to the admin page; everyone else back to where they came from, else home.
const getPathAfterLogin = (user: AuthUser, state: unknown) => {
    if (user.role === "Admin") return ADMIN_PATH;
    const parsed = FromStateSchema.safeParse(state);
    return parsed.success && isPathOnThisSite(parsed.data.from) ? parsed.data.from : "/";
};

export const Login = () => {
    const location = useLocation();
    const user = authStore((state) => state.user);
    const login = authStore((state) => state.login);
    const isLoggingIn = authStore((state) => state.isLoggingIn);
    const error = authStore((state) => state.error);
    const clearError = authStore((state) => state.clearError);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    // An old error must not greet the user next time they open the page.
    useEffect(() => clearError, [clearError]);

    // Logged in (just now, or already before opening this page): move on.
    if (user) {
        return <Navigate to={getPathAfterLogin(user, location.state)} replace />;
    }

    return (
        <main className="py-24 sm:py-32 px-4 sm:px-6">
            <section className="min-h-[70vh] flex items-center justify-center mt-8 sm:mt-12">
                <div className="w-full max-w-md rounded-[32px] sm:rounded-[40px] shadow-2xl border border-white/20 bg-coffee-900/5 p-6 sm:p-10">
                    <h1 className="text-smTtl sm:text-Ttl font-serif font-bold text-coffee-900 leading-tight mb-2">
                        Welcome <span className="text-primary italic">back</span>
                    </h1>
                    <p className="text-coffee-800/80 mb-6 sm:mb-8">Log in to check out and book a table.</p>

                    <form
                        className="space-y-4 sm:space-y-6"
                        onSubmit={async (e) => {
                            e.preventDefault();
                            // On success the store sets the user, and the <Navigate> above moves on.
                            await login(username, password);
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
                                    maxLength={USERNAME_MAX_LENGTH}
                                    autoComplete="username"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    aria-invalid={error ? true : undefined}
                                    aria-describedby={error ? ERROR_ID : undefined}
                                    className="form_input form_input-icon"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5 sm:space-y-2">
                            <label className="booking_form_label" htmlFor="password">Password</label>
                            <div className="relative group">
                                <LuLock className="form_icon" aria-hidden="true" />
                                <input
                                    type="password"
                                    id="password"
                                    value={password}
                                    onChange={(e) => { setPassword(e.target.value); clearError(); }}
                                    required
                                    maxLength={PASSWORD_MAX_LENGTH}
                                    autoComplete="current-password"
                                    aria-invalid={error ? true : undefined}
                                    aria-describedby={error ? ERROR_ID : undefined}
                                    className="form_input form_input-icon"
                                />
                            </div>
                        </div>

                        {/* role="alert": a screen reader reads the error out as soon as it shows. */}
                        {error && <p id={ERROR_ID} role="alert" className="text-terracotta text-smTxt font-medium">{error}</p>}

                        <Button
                            content={isLoggingIn ? "Logging in..." : "Log in"}
                            className="mdRound_dark_btn-bigSize"
                            type="submit"
                            disabled={isLoggingIn}
                        />
                    </form>

                    <p className="mt-6 text-smTxt text-coffee-800/80 text-center">
                        Forgot your password? Please call Coffee Station at{" "}
                        <a href={`tel:${cafeInfo.phone}`} className="font-bold text-coffee-900 underline whitespace-nowrap">{cafeInfo.phone}</a>.
                    </p>
                </div>
            </section>
        </main>
    );
};
