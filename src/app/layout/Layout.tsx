import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";

export const Layout = () =>{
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
