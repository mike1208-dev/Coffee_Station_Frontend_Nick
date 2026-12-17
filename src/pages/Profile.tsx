import { useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { LuLock, LuPhone } from "react-icons/lu";
import { authStore } from "../store/authStore";
import { profileStore } from "../store/profileStore";
import { Button } from "../shared/ui/buttons/Button";
import { ChangePasswordForm } from "../shared/ui/profile/ChangePasswordForm";
import { PASSWORD_MAX_LENGTH, PHONE_MAX_LENGTH } from "../shared/data/formLimits";
import { LOGIN_PATH, PROFILE_PATH } from "../shared/lib/loginLinkState";

const PHONE_ERROR_ID = "profile-phone-error";
const DELETE_ERROR_ID = "profile-delete-error";
const CARD_CLASS = "w-full max-w-md rounded-[32px] sm:rounded-[40px] shadow-2xl border border-white/20 bg-coffee-900/5 p-6 sm:p-10";

export const Profile = () => {
    const user = authStore((state) => state.user);
    const isCheckingSession = authStore((state) => state.isCheckingSession);
    const logout = authStore((state) => state.logout);
    const profile = profileStore((state) => state.profile);
    const loadError = profileStore((state) => state.loadError);
    const loadProfile = profileStore((state) => state.loadProfile);
    const clearMessages = profileStore((state) => state.clearMessages);

    // Logging out or deleting the account goes home; any other logout (the session
    // ended) goes to login.
    const [isLeaving, setIsLeaving] = useState(false);

    const userId = user?.id;
    useEffect(() => {
        if (userId) void loadProfile();
    }, [userId, loadProfile]);

    // Old messages must not greet the user next time they open the page.
    useEffect(() => clearMessages, [clearMessages]);

    if (isCheckingSession) {
        return <ProfileShell><p className="text-coffee-900">Loading...</p></ProfileShell>;
    }

    // Hiding the page from a logged-out visitor is only for comfort: the server checks every request.
    if (!user) {
        return isLeaving
            ? <Navigate to="/" replace />
            : <Navigate to={LOGIN_PATH} state={{ from: PROFILE_PATH }} replace />;
    }

    // Only the logged-in user's own profile: never a profile left over from an earlier login.
    const ownProfile = profile?.id === user.id ? profile : null;

    return (
        <ProfileShell>
            <h1 className="text-smTtl sm:text-Ttl font-serif font-bold text-coffee-900 leading-tight mb-2">
                Your <span className="text-primary italic">profile</span>
            </h1>
            <p className="text-coffee-900 mb-6 sm:mb-8 break-all">
                Logged in as <span className="font-bold">{user.username}</span>
                {user.role === "Admin" && " (Admin)"}
            </p>

            {loadError && <p role="alert" className="text-terracotta text-smTxt font-medium">{loadError}</p>}
            {!ownProfile && !loadError && <p className="text-coffee-900">Loading...</p>}
            {/* key: fresh forms for each profile. Siblings need different keys. */}
            {ownProfile && <PhoneForm key={`phone-${ownProfile.id}`} savedPhone={ownProfile.phone} />}
            {ownProfile && <ChangePasswordForm key={`password-${ownProfile.id}`} />}

            <button
                type="button"
                className="mdRound_light_icon_btn-hoverDark mt-6"
                onClick={() => { setIsLeaving(true); void logout(); }}
            >
                Log out
            </button>

            {ownProfile && (
                <DeleteAccount
                    isAdmin={user.role === "Admin"}
                    onBeforeDelete={() => setIsLeaving(true)}
                    onDeleteFailed={() => setIsLeaving(false)}
                />
            )}
        </ProfileShell>
    );
};

const ProfileShell = ({ children }: { children: ReactNode }) => (
    <main className="py-24 sm:py-32 px-4 sm:px-6">
        <section className="min-h-[70vh] flex items-center justify-center mt-8 sm:mt-12">
            <div className={CARD_CLASS}>{children}</div>
        </section>
    </main>
);

const PhoneForm = ({ savedPhone }: { savedPhone: string }) => {
    const updatePhone = profileStore((state) => state.updatePhone);
    const isSavingPhone = profileStore((state) => state.isSavingPhone);
    const phoneError = profileStore((state) => state.phoneError);
    const isPhoneSaved = profileStore((state) => state.isPhoneSaved);
    const clearMessages = profileStore((state) => state.clearMessages);
    const [phone, setPhone] = useState(savedPhone);

    return (
        <form
            className="space-y-4"
            onSubmit={async (e) => {
                e.preventDefault();
                const phoneAsSaved = await updatePhone(phone);
                // Show the phone as it was saved (the server trims spaces).
                if (phoneAsSaved !== null) setPhone(phoneAsSaved);
            }}
        >
            <div className="space-y-1.5 sm:space-y-2">
                <label className="booking_form_label" htmlFor="phone">Phone</label>
                <div className="relative group">
                    <LuPhone className="form_icon" aria-hidden="true" />
                    <input
                        type="tel"
                        id="phone"
                        value={phone}
                        onChange={(e) => { setPhone(e.target.value); clearMessages(); }}
                        required
                        maxLength={PHONE_MAX_LENGTH}
                        autoComplete="tel"
                        aria-invalid={phoneError ? true : undefined}
                        aria-describedby={phoneError ? PHONE_ERROR_ID : undefined}
                        className="form_input form_input-icon"
                    />
                </div>
            </div>

            {/* role="alert" / role="status": a screen reader reads the message out when it shows. */}
            {phoneError && <p id={PHONE_ERROR_ID} role="alert" className="text-terracotta text-smTxt font-medium">{phoneError}</p>}
            <p role="status" className="text-coffee-900 text-smTxt font-medium empty:hidden">{isPhoneSaved ? "Phone saved" : ""}</p>

            <Button
                content={isSavingPhone ? "Saving..." : "Save phone"}
                className="mdRound_dark_btn-bigSize"
                type="submit"
                disabled={isSavingPhone}
            />
        </form>
    );
};

const DeleteAccount = ({ isAdmin, onBeforeDelete, onDeleteFailed }: { isAdmin: boolean, onBeforeDelete: () => void, onDeleteFailed: () => void }) => {
    const deleteAccount = profileStore((state) => state.deleteAccount);
    const isDeleting = profileStore((state) => state.isDeleting);
    const deleteError = profileStore((state) => state.deleteError);
    const clearMessages = profileStore((state) => state.clearMessages);
    const [isOpen, setIsOpen] = useState(false);
    const openButtonRef = useRef<HTMLButtonElement>(null);
    const wasOpen = useRef(false);

    // After Cancel, the keyboard focus goes back to "Delete account..." instead of the
    // top of the page. Not on the first render: opening the page must not move the focus.
    useEffect(() => {
        if (wasOpen.current && !isOpen) openButtonRef.current?.focus();
        wasOpen.current = isOpen;
    }, [isOpen]);
    const [password, setPassword] = useState("");

    return (
        <section className="mt-8 pt-6 border-t border-coffee-900/10" aria-labelledby="delete-account-title">
            <h2 id="delete-account-title" className="font-serif font-bold text-coffee-900 text-mdTxt mb-2">Delete account</h2>
            <p className="text-coffee-900 text-smTxt mb-4">
                {isAdmin
                    ? "The admin account can't be deleted."
                    : "This can't be undone. Your past orders and bookings stay with the café."}
            </p>

            {!isAdmin && !isOpen && (
                <button ref={openButtonRef} type="button" className="mdRound_light_icon_btn-hoverDark" onClick={() => setIsOpen(true)}>
                    Delete account...
                </button>
            )}

            {!isAdmin && isOpen && (
                // The second step is the confirmation: the password and a second button.
                <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                        e.preventDefault();
                        onBeforeDelete();
                        const isDeleted = await deleteAccount(password);
                        if (!isDeleted) onDeleteFailed();
                    }}
                >
                    <div className="space-y-1.5 sm:space-y-2">
                        <label className="booking_form_label" htmlFor="delete-password">Your password</label>
                        <div className="relative group">
                            <LuLock className="form_icon" aria-hidden="true" />
                            <input
                                type="password"
                                id="delete-password"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); clearMessages(); }}
                                required
                                maxLength={PASSWORD_MAX_LENGTH}
                                autoComplete="current-password"
                                // The box opens on a click, so the field it asks for gets the focus.
                                autoFocus
                                aria-invalid={deleteError ? true : undefined}
                                aria-describedby={deleteError ? DELETE_ERROR_ID : undefined}
                                className="form_input form_input-icon"
                            />
                        </div>
                    </div>

                    {deleteError && <p id={DELETE_ERROR_ID} role="alert" className="text-terracotta text-smTxt font-medium">{deleteError}</p>}

                    <Button
                        content={isDeleting ? "Deleting..." : "Delete my account"}
                        className="mdRound_dark_btn-bigSize"
                        type="submit"
                        disabled={isDeleting}
                    />
                    <button
                        type="button"
                        className="mdRound_light_icon_btn-hoverDark"
                        disabled={isDeleting}
                        onClick={() => { setIsOpen(false); setPassword(""); clearMessages(); }}
                    >
                        Cancel
                    </button>
                </form>
            )}
        </section>
    );
};
