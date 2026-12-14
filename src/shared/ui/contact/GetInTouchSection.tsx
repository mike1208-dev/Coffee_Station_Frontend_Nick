import { LuMapPin, LuPhone, LuMail  } from "react-icons/lu";
import { ContactCard } from "../card/ContactCard";
import { cafeInfo } from "../../data/cafeInfo";

export const GetInTouchSection = () => {
    return (
        <section className="relative min-h-screen">
            <div className="container mx-auto px-6 max-w-4xl relative z-10">
                <div className="text-center mb-16 sm:mb-24">
                    <span className="text-terracotta font-bold uppercase tracking-[0.3em] sm:tracking-[0.4em] text-sm1Txt sm:text-smTxt mb-3 sm:mb-4 block">Reach Out</span>
                    <h1 className="text-Ttl sm:text-bgTtl md:text-lgTtl font-bold text-coffee-900 mb-6 sm:mb-8 font-serif italic">
                        Get in <span className="not-italic">Touch</span>
                    </h1>
                    <p className="text-coffee-800/70 max-w-2xl mx-auto font-medium text-mdTxt sm:text-bgTxt leading-relaxed">Whether you have a question about our beans or just want to share your coffee experience, we're here to listen.</p>
                </div>
                {/* Hidden heading: the card titles below are h3, so screen readers need an h2 here. */}
                <h2 className="sr-only">Ways to reach us</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-10 mb-16 sm:mb-20">
                    <ContactCard title="Visit Us" content={`${cafeInfo.street}\n${cafeInfo.city}`} icon={LuMapPin} />
                    <ContactCard title="Call Us" content={`${cafeInfo.phone}\n${cafeInfo.hours}`} icon={LuPhone} />
                    <ContactCard title="Email Us" content={cafeInfo.email} icon={LuMail} />
                </div>
            </div>
        </section>
    );
}