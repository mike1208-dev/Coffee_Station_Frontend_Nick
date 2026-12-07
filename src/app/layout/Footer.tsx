import { Link } from "react-router-dom";
import { navItems } from "../../shared/data/navItems";
import { cafeInfo } from "../../shared/data/cafeInfo";

export const Footer = () => {

    return (
        <footer className="bg-coffee-950 text-coffee-100 pt-16 sm:pt-20 pb-8 sm:pb-10 relative overflow-hidden">
            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-12 lg:gap-8 mb-12 sm:mb-16">
                    <div>
                        <h3 className="text-smTtl font-bold font-serif text-white flex items-center gap-2">
                            Coffee
                            <span className="text-coffee-400">'station</span>
                        </h3>
                        <p className="text-coffee-200/60 leading-relaxed font-medium max-w-xs mt-6">Elevating your daily ritual with handcrafted excellence.</p>
                    </div>
                    <div>
                        <h4 className="text-sm1Txt font-bold uppercase tracking-[0.2em] mb-8 text-coffee-400">Navigation</h4>
                        <ul className="space-y-4">
                            {navItems.map((item, index) => {
                                return (
                                    <li key={index}>
                                        <Link to={item.path} className="text-sm sm:text-base text-coffee-100/70 hover:text-white transition-colors flex items-center gap-2 group">
                                            <span className="w-0 h-px bg-terracotta group-hover:w-4 transition-all"></span>
                                            {item.content}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-sm1Txt font-bold uppercase tracking-[0.2em] mb-8 text-coffee-400">OUR SPACE</h4>
                        <ul className="space-y-4 text-coffee-100/70 font-medium">
                            <li className="flex items-start gap-3">
                                <span className="text-terracotta mt-1">•</span>
                                <span>{cafeInfo.street} <br/> {cafeInfo.city}</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-terracotta mt-1">•</span>
                                <span>{cafeInfo.email} <br/> {cafeInfo.phone}</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-terracotta mt-1">•</span>
                                <span>{cafeInfo.hours}</span>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-sm1Txt font-bold uppercase tracking-[0.2em] mb-8 text-coffee-400">Reserve</h4>
                        <p className="text-coffee-100/60 text-smTxt mb-6 font-medium">Planning a visit? Book your table online.</p>
                        <Link to="/reserve" className="mdRound_light_btn-search inline-block">
                            Book a Table
                        </Link>
                    </div>
                </div>
                <div className="pt-6 sm:pt-8 border-t border-white/10 text-center text-sm1Txt sm:text-smTxt text-coffee-100/60">
                    <p>© 2026 Coffee'station. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}