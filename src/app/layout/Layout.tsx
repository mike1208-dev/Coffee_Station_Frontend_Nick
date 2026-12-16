import { Suspense, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { authStore } from "../../store/authStore";

export const Layout = () =>{
    // Ask the server once who is logged in, so a login survives a reload (#55).
    useEffect(() => {
        void authStore.getState().checkSession();
    }, []);

    return (
        <>
            <Header/>
            {/* Shown while a page's file loads; the header and footer stay on screen. */}
            <Suspense fallback={<p role="status" className="min-h-screen p-10 text-center text-coffee-800">Loading…</p>}>
                <Outlet/>
            </Suspense>
            <Footer/>
        </>
    );
}
