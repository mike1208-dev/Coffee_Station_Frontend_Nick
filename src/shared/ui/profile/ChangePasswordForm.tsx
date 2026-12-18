import { useState } from "react";
import { LuLock } from "react-icons/lu";
import { profileStore } from "../../../store/profileStore";
import { Button } from "../buttons/Button";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../../data/formLimits";

const ERROR_ID = "change-password-error";
const NEW_PASSWORD_HINT_ID = "new-password-hint";
const MISMATCH_MESSAGE = "The new passwords don't match";

const emptyForm = { currentPassword: "", newPassword: "", repeatPassword: "" };

export const ChangePasswordForm = () => {
    const changePassword = profileStore((state) => state.changePassword);
    const showPasswordError = profileStore((state) => state.showPasswordError);
    const isChangingPassword = profileStore((state) => state.isChangingPassword);
    const passwordError = profileStore((state) => state.passwordError);
    const isPasswordChanged = profileStore((state) => state.isPasswordChanged);
    const clearMessages = profileStore((state) => state.clearMessages);
    const [form, setForm] = useState(emptyForm);

    const fields = [
        { id: "current-password", key: "currentPassword", label: "Current password", autoComplete: "current-password", minLength: undefined, hintId: undefined },
        { id: "new-password", key: "newPassword", label: "New password", autoComplete: "new-password", minLength: PASSWORD_MIN_LENGTH, hintId: NEW_PASSWORD_HINT_ID },
        { id: "repeat-password", key: "repeatPassword", label: "New password again", autoComplete: "new-password", minLength: PASSWORD_MIN_LENGTH, hintId: undefined },
    ] as const;

    // Each input is described by its hint (if any), and also by the error while one shows.
    const describedBy = (hintId: string | undefined) =>
        [hintId, passwordError ? ERROR_ID : undefined].filter(Boolean).join(" ") || undefined;

    return (
        <section className="mt-8 pt-6 border-t border-coffee-900/10" aria-labelledby="change-password-title">
            <h2 id="change-password-title" className="font-serif font-bold text-coffee-900 text-mdTxt mb-4">Change password</h2>
            <form
                className="space-y-4"
                onSubmit={async (e) => {
                    e.preventDefault();
                    // Checked here, before sending: the server only gets the new password once.
                    if (form.newPassword !== form.repeatPassword) {
                        showPasswordError(MISMATCH_MESSAGE);
                        return;
                    }
                    const isChanged = await changePassword(form.currentPassword, form.newPassword);
                    // No password stays on the screen after a change.
                    if (isChanged) setForm(emptyForm);
                }}
            >
                {fields.map((field) => (
                    <div key={field.id} className="space-y-1.5 sm:space-y-2">
                        <label className="booking_form_label" htmlFor={field.id}>{field.label}</label>
                        <div className="relative group">
                            <LuLock className="form_icon" aria-hidden="true" />
                            <input
                                type="password"
                                id={field.id}
                                value={form[field.key]}
                                onChange={(e) => { setForm({ ...form, [field.key]: e.target.value }); clearMessages(); }}
                                required
                                minLength={field.minLength}
                                maxLength={PASSWORD_MAX_LENGTH}
                                autoComplete={field.autoComplete}
                                aria-invalid={passwordError ? true : undefined}
                                aria-describedby={describedBy(field.hintId)}
                                className="form_input form_input-icon"
                            />
                        </div>
                        {field.hintId && (
                            <p id={field.hintId} className="text-smTxt text-coffee-900">At least {PASSWORD_MIN_LENGTH} characters</p>
                        )}
                    </div>
                ))}

                {/* role="alert" / role="status": a screen reader reads the message out when it shows. */}
                {passwordError && <p id={ERROR_ID} role="alert" className="text-terracotta text-smTxt font-medium">{passwordError}</p>}
                <p role="status" className="text-coffee-900 text-smTxt font-medium empty:hidden">{isPasswordChanged ? "Password changed" : ""}</p>

                <Button
                    content={isChangingPassword ? "Changing..." : "Change password"}
                    className="mdRound_dark_btn-bigSize"
                    type="submit"
                    disabled={isChangingPassword}
                />
            </form>
        </section>
    );
};
