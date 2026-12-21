import { useEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { LuEye, LuEyeOff, LuLock } from "react-icons/lu";

// Every input setting except the type and the look, which this field decides.
type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className">;

const EYE_ICON_CLASS = "w-4 h-4 sm:w-5 sm:h-5";

// A password field with the lock icon and a button that shows or hides the password.
export const PasswordInput = (props: PasswordInputProps) => {
    const [isShown, setIsShown] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // The password hides again when its form is sent.
    useEffect(() => {
        const form = inputRef.current?.form;
        if (!form) return;
        const hide = () => setIsShown(false);
        form.addEventListener("submit", hide);
        return () => form.removeEventListener("submit", hide);
    }, []);

    return (
        <div className="relative group">
            <LuLock className="form_icon" aria-hidden="true" />
            <input
                {...props}
                ref={inputRef}
                type={isShown ? "text" : "password"}
                // Shown as text, the browser must not fix or capitalize the password.
                spellCheck={false}
                autoCapitalize="none"
                // Edge adds its own eye to password fields; hide it so there is only ours.
                className="form_input form_input-icon pr-12 sm:pr-14 [&::-ms-reveal]:hidden"
            />
            {/* One name, and aria-pressed says on or off: "Show password, toggle button, pressed". */}
            <button
                type="button"
                aria-label="Show password"
                aria-pressed={isShown}
                onClick={() => setIsShown(!isShown)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-coffee-700 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
                {isShown ? <LuEyeOff className={EYE_ICON_CLASS} aria-hidden="true" /> : <LuEye className={EYE_ICON_CLASS} aria-hidden="true" />}
            </button>
        </div>
    );
};
