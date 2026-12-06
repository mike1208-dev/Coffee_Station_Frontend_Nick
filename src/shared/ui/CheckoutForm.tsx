import { useState } from "react";
import { orderStore } from "../../store/orderStore";
import { Button } from "./buttons/Button";
import { NAME_MAX_LENGTH, PHONE_MAX_LENGTH } from "../data/formLimits";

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
                maxLength={NAME_MAX_LENGTH}
                autoComplete="name"
                className="form_input py-3 px-4"
                aria-label="Your name"
            />
            <input
                type="tel"
                placeholder="Phone"
                value={phone}
                onChange={(e) => {setPhone(e.target.value)}}
                required
                maxLength={PHONE_MAX_LENGTH}
                autoComplete="tel"
                className="form_input py-3 px-4"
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
