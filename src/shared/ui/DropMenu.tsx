import { Link, useLocation } from "react-router-dom";
import { navItems } from "../data/navItems";
import { authStore } from "../../store/authStore";
import { LOGIN_PATH, PROFILE_PATH, loginLinkState } from "../lib/loginLinkState";
import { LOGIN_ENABLED } from "../../api/authApi";
import { PROFILE_ENABLED } from "../../api/profileApi";

export const DropMenu = ({isDropMenuOpen, setIsDropMenuOpen} : {isDropMenuOpen : boolean, setIsDropMenuOpen: (value: boolean) => void}) => {

    const location = useLocation();
    const user = authStore((state) => state.user);
    const isCheckingSession = authStore((state) => state.isCheckingSession);
    const logout = authStore((state) => state.logout);

    return (
        <div className={`fixed top-24 left-1/2 w-[94%] rounded-[32px] sm:rounded-[40px] z-50 p-8 sm:p-10 shadow-2xl flex flex-col items-center gap-6 sm:gap-8 border border-white/40 -translate-x-1/2 bg-white/40 lg:hidden backdrop-blur-3xl ${isDropMenuOpen ? "" : "hidden"}`}>
            <div className="flex flex-col gap-4 sm:gap-6 w-full text-center">
                {navItems.map((item) => {
                    return (
                        <div key={item.path}>
                            <Link 
                                to={item.path}
                                onClick={() => {setIsDropMenuOpen(false)}}
                                className={`text-bgTxt sm:text-lgTxt font-serif font-bold transition-all ${item.path === location.pathname ? "text-terracotta italic" : "text-coffee-900"}`}
                            >
                                {item.content}
                            </Link>
                        </div>
                    );
                })}
            </div>
            <div className="w-full pt-6 border-t border-coffee-900/10 flex flex-col gap-4 text-center">
                {/* Nothing while we ask the server who is logged in. */}
                {LOGIN_ENABLED && !isCheckingSession && (user ? (
                    <p className="text-coffee-900">
                        Logged in as <span className="font-bold break-all">{user.username}</span>
                        {PROFILE_ENABLED && (
                            <>
                                {" · "}
                                <Link
                                    to={PROFILE_PATH}
                                    onClick={() => {setIsDropMenuOpen(false)}}
                                    className="font-bold underline"
                                >
                                    My profile
                                </Link>
                            </>
                        )}
                        {" · "}
                        <button
                            type="button"
                            onClick={() => {setIsDropMenuOpen(false); void logout();}}
                            className="font-bold underline"
                        >
                            Log out
                        </button>
                    </p>
                ) : (
                    <Link
                        to={LOGIN_PATH}
                        state={loginLinkState(location)}
                        onClick={() => {setIsDropMenuOpen(false)}}
                        className="text-bgTxt sm:text-lgTxt font-serif font-bold text-coffee-900"
                    >
                        Log in
                    </Link>
                ))}
                <Link to="/reserve" className="w-full block py-4 bg-coffee-900 text-white rounded-[20px] sm:rounded-[24px] font-bold text-center sm:text-bgTxt shadow-2xl">Book a Table</Link>
            </div>
        </div>
    );
}