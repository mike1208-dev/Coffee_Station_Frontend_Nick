import { LuCoffee, LuShoppingBag, LuMenu, LuX, LuLogOut, LuUser, LuCircleUser } from "react-icons/lu";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../../shared/ui/buttons/Button";
import { CartNumBadge } from "../../shared/ui/badges/CartNumBadge";
import { cartStore, selectTotalNum } from "../../store/cartStore";
import { HamburgerBtn } from "./buttons/HamburgerBtn";
import { navItems } from "../data/navItems";
import { authStore } from "../../store/authStore";
import { LOGIN_PATH, PROFILE_PATH, loginLinkState } from "../lib/loginLinkState";
import { LOGIN_ENABLED } from "../../api/authApi";
import { PROFILE_ENABLED } from "../../api/profileApi";

// Icon only, like the cart: the bar has no room for more text. Below 1024 px
// (phones and tablets) the drop menu shows these instead.
// Logged in, the icon opens the profile page (logout is there); without the profile
// page (until #58) it logs out.
// While we ask the server who is logged in, the icon keeps its place but is
// invisible (and can't be clicked), so the cart doesn't jump when the answer comes.
const AUTH_ICON_CLASS = "hidden lg:block p-2.5 text-bgTxt text-coffee-900 hover:bg-white/20 rounded-2xl transition-all duration-300";

export const NavBar = ({isCartOpen, isDropMenuOpen, setIsCartOpen, setIsDropMenuOpen} : {isCartOpen : boolean, isDropMenuOpen : boolean, setIsCartOpen: (value: boolean) => void, setIsDropMenuOpen: (value: boolean) => void}) => {

    const location = useLocation();
    const totalNum = cartStore(selectTotalNum);
    const user = authStore((state) => state.user);
    const isCheckingSession = authStore((state) => state.isCheckingSession);
    const logout = authStore((state) => state.logout);
    const authIconClass = `${AUTH_ICON_CLASS} ${isCheckingSession ? "invisible" : ""}`;

    return (
        <nav className="fixed top-4 z-50 left-1/2 w-[94%] sm:w-[90%] max-w-5xl py-2 px-4 md:px-10 rounded-[28px] border border-white/20 shadow-2xl backdrop-blur-xl  bg-white/40 transition-all duration-500 ease-in-out flex items-center justify-between -translate-x-1/2">
            <Link to="/" className="flex items-center gap-2 text-bgTxt sm:text-lgTxt md:text-bgTxt lg:text-lgTxt font-bold text-coffee-900 tracking-tight shrink-0 z-20 font-serif group">
                <span className="p-1.5 sm:p-2 bg-coffee-900 rounded-xl sm:rounded-2xl text-white group-hover:rotate-12 transition-transform duration-300">
                    <LuCoffee />
                </span>
                <span>
                    Coffee
                    <span className="text-coffee-600 font-normal italic">'station</span>
                </span>
            </Link>
            <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center lg:gap-6 xl:gap-10">
                {navItems.map((item) => {
                    return (
                        <Link to={item.path} key={item.path} className={item.path === location.pathname ? "nav_btn_header-act" : "nav_btn_header"}>{item.content}</Link>
                    );
                })}
            </div>
            <div className="flex items-center gap-2 md:gap-4 z-20">
                <button
                    type="button"
                    className="relative p-2.5 text-bgTxt text-coffee-900 hover:bg-white/20 rounded-2xl transition-all duration-300 group"
                    onClick={() => {setIsCartOpen(!isCartOpen)}}
                    aria-label={`${isCartOpen ? "Close" : "Open"} cart (${totalNum} ${totalNum === 1 ? "item" : "items"})`}
                    aria-expanded={isCartOpen}
                >
                    <LuShoppingBag />
                    <CartNumBadge num={totalNum} />
                </button>
                {LOGIN_ENABLED && (user ? (PROFILE_ENABLED ? (
                    <Link
                        to={PROFILE_PATH}
                        className={authIconClass}
                        aria-label={`Profile (${user.username})`}
                        title={`Profile (${user.username})`}
                    >
                        <LuCircleUser aria-hidden="true" />
                    </Link>
                ) : (
                    <button
                        type="button"
                        onClick={() => {void logout();}}
                        className={authIconClass}
                        aria-label={`Log out ${user.username}`}
                        title={`Log out ${user.username}`}
                    >
                        <LuLogOut aria-hidden="true" />
                    </button>
                )) : (
                    <Link
                        to={LOGIN_PATH}
                        state={loginLinkState(location)}
                        className={authIconClass}
                        aria-label="Log in"
                        title="Log in"
                    >
                        <LuUser aria-hidden="true" />
                    </Link>
                ))}
                <Link to="/reserve" className="hidden lg:block">
                    <Button content="Reserve" className="mdRound_dark_btn block"/>
                </Link>
                <HamburgerBtn
                    icon={isDropMenuOpen ? LuX : LuMenu}
                    className="mdRound_dark_btn-icon lg:hidden"
                    onClick={() => {setIsDropMenuOpen(!isDropMenuOpen)}}
                    ariaLabel={isDropMenuOpen ? "Close menu" : "Open menu"}
                    ariaExpanded={isDropMenuOpen}
                />
            </div>
        </nav>
    );
}