import { Link } from "react-router-dom";
import { Button } from "../buttons/Button";
import src from "../../../assets/images/photo-1501339847302-ac426a4a7cbb.avif";

export const CTASection = () => {

    return (
        <section className="relative overflow-hidden bg-contain bg-center" style={{ backgroundImage: `url("${src}")`}}>
            <div className="text-center py-32 bg-gradient-to-t from-coffee-950 via-coffee-950/60 bg-coffee-950/90">
                <p className="text-terracotta-light font-bold uppercase tracking-[0.3em] sm:tracking-[0.4em] text-sm3Txt sm:text-sm1Txt mb-4 sm:mb-6 block">Join Us Today</p>
                <h2 className="text-smTtl sm:text-Ttl md:text-lgTtl font-serif font-bold mb-6 sm:mb-8 text-white leading-tight">
                    Experience the <br />
                    <span className="text-coffee-200 italic font-normal">Perfect Brew</span>
                </h2>
                <p className="sm:text-bgTxt text-coffee-100/70 mb-8 sm:mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
                    Book a table today and immerse yourself in an atmosphere where every detail is crafted for your comfort.
                </p>
                <Link to="/reserve">
                    <Button content="Reserve Your Experience" className="mdRound_light_btn-bigSize group"/>
                </Link>
            </div>
        </section>
    );
}