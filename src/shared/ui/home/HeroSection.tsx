import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useState, type MouseEvent as ReactMouseEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "../buttons/Button";
import heroSrc from "../../../assets/images/products/tea (3).avif";

export const HeroSection = () => {
    const reduceMotion = useReducedMotion();

    const { scrollY } = useScroll();
    const textY  = useTransform(scrollY, [0, 500], [0, 150]);
    const imageY = useTransform(scrollY, [0, 500], [0, -80]);
    
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const cardX = useSpring(mouseX, { stiffness: 120, damping: 20 });
    const cardY = useSpring(mouseY, { stiffness: 120, damping: 20 });

    const handleMouseMove = (e: ReactMouseEvent<HTMLElement>) => {
        if (reduceMotion) return;
        const ratioX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
        const ratioY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
        mouseX.set(ratioX * 12);
        mouseY.set(ratioY * 12);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    const [isDesktop, setIsDesktop] = useState(() => window.matchMedia("(min-width: 1024px)").matches);

    useEffect(() => {
        const query = window.matchMedia("(min-width: 1024px)");
        const handleChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
        query.addEventListener("change", handleChange);
        return () => query.removeEventListener("change", handleChange);
    }, []);

    const scrollMove = !reduceMotion && isDesktop;

    return (
        <section
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative min-h-screen lg:min-h-[110vh] flex items-center justify-center pt-24 pb-20"
        >
            <div className="container mx-auto px-6 sm:px-8 lg:px-20 relative z-10 grid lg:grid-cols-2 gap-10 lg:gap-8 items-center max-w-6xl">
                <motion.div
                    style={scrollMove ? { y: textY } : undefined}
                    className="text-center lg:text-left space-y-6 lg:space-y-8 relative z-20"
                >
                    <h1 className="text-Ttl sm:text-bgTtl xl:text-hgTtl font-serif font-bold text-coffee-900 leading-[1.1]">Sip the Extraordinary</h1>
                    <p className="text-base sm:text-lg lg:text-xl text-coffee-800/80 max-w-lg mx-auto lg:mx-0 font-medium leading-relaxed">Experience coffee crafted with passion, served in liquid glass elegance. Warmth in every cup.</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2 sm:pt-4">
                        <Link to="/menu">
                            <Button content="Order Now" className="flRound_dark_btn w-full sm:w-auto"/>
                        </Link>
                        <Link to="/menu">
                            <Button content="View Full Menu" className="flRound_light_btn w-full sm:w-auto"/>
                        </Link>
                    </div>
                </motion.div>

                <motion.div
                    style={scrollMove ? { y: imageY } : undefined}
                    className="relative h-[350px] sm:h-[450px] lg:h-[600px] flex items-center justify-center mt-6 md:mt-0"
                >
                    <motion.div
                        style={reduceMotion ? undefined : { x: cardX, y: cardY }}
                        className="relative w-full h-full flex items-center justify-center"
                    >
                        <motion.div
                            animate={reduceMotion ? undefined : { rotate: [0, -6, 0] }}
                            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute w-[240px] sm:w-[320px] md:w-[340px] lg:w-[380px] h-[300px] sm:h-[400px] md:h-[480px] rounded-[32px] sm:rounded-[40px] md:rounded-[50px] z-0 border-t border-l border-white/40 shadow-2xl backdrop-blur-lg"
                        />

                        <motion.div
                            animate={reduceMotion ? undefined : { rotate: [0, 12, 0] }}
                            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                            className="absolute w-[220px] sm:w-[300px] md:w-[310px] lg:w-[350px] h-[280px] sm:h-[380px] md:h-[450px] rounded-[32px] sm:rounded-[40px] md:rounded-[50px] z-0 border-b border-r border-white/40 shadow-xl backdrop-blur-md bg-white/5"
                        />

                        <div className="w-[180px] sm:w-[260px] md:w-[260px] h-[180px] sm:h-[260px] md:h-[260px] relative rounded-full overflow-hidden border-4 border-white/20 shadow-2xl">
                            <img src={heroSrc} alt="A cup of chai latte" className="w-full h-full object-cover"/>
                        </div>
                        <div className="absolute top-4 sm:top-10 md:top-20 -right-2 sm:-right-4 glass px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 md:py-3 rounded-xl sm:rounded-2xl flex items-center gap-2 md:gap-3 shadow-lg z-20 cursor-pointer backdrop-blur-lg">
                            <span className="text-lgTxt">🔥</span>
                            <div>
                                <p className="text-sm2Txt font-bold text-coffee-800 uppercase tracking-wider">Top Pick</p>
                                <p className="font-bold text-coffee-900">Chai Latte</p>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
