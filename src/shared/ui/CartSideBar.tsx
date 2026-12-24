import { LuShoppingBag, LuX, LuCheck } from "react-icons/lu";
import { orderStore } from "../../store/orderStore";
import { CartCard } from "./card/CartCard";
import { cartStore, selectTotalPrice } from "../../store/cartStore";
import { CheckoutForm } from "./CheckoutForm";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../lib/formatPrice";

export const CartSideBar = ({isCartOpen, setIsCartOpen} : {isCartOpen : boolean, setIsCartOpen: (value: boolean) => void}) => {

    const cartProducts = cartStore((state) => state.cartProducts);
    const totalPrice = cartStore(selectTotalPrice);
    const lastOrder = orderStore((state) => state.lastOrder);
    const resetOrder = orderStore((state) => state.reset);
    const navigate = useNavigate();
    // Show the success view only while the cart is still empty after the order.
    const showSuccess = lastOrder !== null && cartProducts.length === 0;
    useEffect(() => {
        if (!isCartOpen) resetOrder();
    }, [isCartOpen, resetOrder]);

    return (
        <aside className={`fixed top-0 right-0 h-full w-full max-w-md bg-cream/85 backdrop-blur-xl z-50 shadow-2xl flex flex-col border-1 border-white/30 ${isCartOpen ? "" : "hidden"}`}>
            <div className="p-6 flex items-center justify-between border-b border-white/10">
                <h2 className="text-2xl font-serif font-bold text-coffee-900 flex items-center gap-2">
                    <LuShoppingBag />
                    Your Order
                </h2>
                <button type="button" className="p-2 text-lgTxt hover:bg-white/20 rounded-full transition-colors" aria-label="Close cart" onClick={() => {setIsCartOpen(false)}}>
                    <LuX />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cartProducts.map((item) => {
                    return (
                        <CartCard id={item.id} img={item.image} name={item.name} price={item.price} amount={item.amount} key={item.id}/>
                    );
                })}

                {showSuccess && (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white">
                            <LuCheck className="w-8 h-8"/>
                        </div>
                        <h3 className="text-lgTxt font-serif font-bold text-coffee-900">Order placed!</h3>
                        <p className="text-coffee-800">Order number: <span className="font-bold">{lastOrder.orderNumber}</span></p>
                        <p className="text-coffee-800">Total: <span className="font-bold">{formatPrice(lastOrder.totalPrice)}</span></p>
                    </div>
                )}

                <div className={`h-full flex flex-col items-center justify-center text-center text-coffee-850 ${cartProducts.length || showSuccess ? "hidden" : ""}`}>
                    <LuShoppingBag className="mb-4 opacity-50 text-mdTtl"/>
                    <p className="mdTxt">Your cart is empty</p>
                    <button
                        type="button"
                        className="mt-4 text-primary font-bold hover:underline"
                        onClick={() => {
                            setIsCartOpen(false);
                            navigate("/menu");
                        }}
                    >
                        Browse Menu
                    </button>
                </div>
            </div>

            <div className={`p-6 border-1 border-white/10 bg-white/5 backdrop-blur-md ${cartProducts.length ? "" : "hidden"}`}>
                <div className="flex justify-between items-center mb-6 text-xl font-bold text-coffee-900">
                    <span>Total</span>
                    <span>{formatPrice(totalPrice)}</span>
                </div>
                <CheckoutForm onLeave={() => {setIsCartOpen(false)}} />
            </div>
        </aside>
    );
}