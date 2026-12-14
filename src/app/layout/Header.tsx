import { useEffect, useState } from "react";
import { NavBar } from "../../shared/ui/NavBar";
import { CartSideBar } from "../../shared/ui/CartSideBar";
import { DropMenu } from "../../shared/ui/DropMenu";

export const Header = () => {

    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isDropMenuOpen, setIsDropMenuOpen] = useState(false);

    // Escape closes the open cart or phone menu, like a click on the dark overlay.
    useEffect(() => {
        if (!isCartOpen && !isDropMenuOpen) return;

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setIsCartOpen(false);
            setIsDropMenuOpen(false);
        };

        document.addEventListener("keydown", closeOnEscape);
        return () => document.removeEventListener("keydown", closeOnEscape);
    }, [isCartOpen, isDropMenuOpen]);

    const overlayClass = isCartOpen ? "" : isDropMenuOpen ? "md:hidden" : "hidden";

    return (
        <header>
            <NavBar isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen} isDropMenuOpen={isDropMenuOpen} setIsDropMenuOpen={setIsDropMenuOpen}/>
            <DropMenu isDropMenuOpen={isDropMenuOpen} setIsDropMenuOpen={setIsDropMenuOpen} />
            <div
                className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 ${overlayClass}`}
                onClick={() => {setIsCartOpen(false); setIsDropMenuOpen(false);}}
            ></div>
            <CartSideBar isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen}/>
        </header>
    );
}