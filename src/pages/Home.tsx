import { lazy, Suspense } from "react";
import { ErrorBoundary } from "../app/ErrorBoundary";
import { CTASection } from "../shared/ui/home/CTASection";
import { HeroSection } from "../shared/ui/home/HeroSection";
import { TopSellingSection } from "../shared/ui/home/TopSellingSection";

// The two sliders need Swiper, a large library. They are lower on the page,
// so they load on their own and the top of the page shows without waiting.
const AmbienceSection = lazy(() => import("../shared/ui/home/AmbienceSection").then((m) => ({ default: m.AmbienceSection })));
const CommunityLoveSection = lazy(() => import("../shared/ui/home/CommunityLoveSection").then((m) => ({ default: m.CommunityLoveSection })));

export const Home = () => {
    return (
        <main>
            <div className="pb-20">
                <HeroSection />
                <TopSellingSection />
                {/* If a slider file cannot load, only that slider is missing. */}
                <ErrorBoundary fallback={null}>
                    <Suspense fallback={null}>
                        <AmbienceSection />
                    </Suspense>
                </ErrorBoundary>
                <ErrorBoundary fallback={null}>
                    <Suspense fallback={null}>
                        <CommunityLoveSection />
                    </Suspense>
                </ErrorBoundary>
                <CTASection />
            </div>
        </main>
    );
}
