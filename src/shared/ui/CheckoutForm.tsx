import { useState } from "react";
import { orderStore } from "../../store/orderStore";
import { Button } from "./buttons/Button";

const inputClass = "w-full bg-white/40 border border-white/30 rounded-xl py-3 px-4 text-coffee-900 placeholder:text-coffee-800 focus:bg-white/70 focus:ring-2 focus:ring-primary focus:outline-none transition-all";

export const CheckoutForm = () => {
    const [customerName, setCustomerName] = useState("");
    const [phone, setPhone] = useState("");

    const isSubmitting = orderStore((state) => state.isSubmitting);
    const error = orderStore((state) => state.error);
    const placeOrder = orderStore((state) => state.placeOrder);

    return (
        <form
            className="space-y-3"
            onSubmit={async (e) => {
                e.preventDefault();
                await placeOrder(customerName.trim(), phone.trim());
                // Clear the fields only when the order was placed.
                if (!orderStore.getState().error) {
                    setCustomerName("");
                    setPhone("");
                }
            }}
        >
            <input
                type="text"
                placeholder="Your name"
                value={customerName}
                onChange={(e) => {setCustomerName(e.target.value)}}
                required
                maxLength={100}
                autoComplete="name"
                className={inputClass}
                aria-label="Your name"
            />
            <input
                type="tel"
                placeholder="Phone"
                value={phone}
                onChange={(e) => {setPhone(e.target.value)}}
                required
                maxLength={30}
                autoComplete="tel"
                className={inputClass}
                aria-label="Phone"
            />
            {error && <p className="text-terracotta text-smTxt font-medium">{error}</p>}
            <Button
                type="submit"
                content={isSubmitting ? "Placing order..." : "Checkout"}
                className="mdRound_dark_btn-bigSize"
                disabled={isSubmitting}
            />
        </form>
    );
};
