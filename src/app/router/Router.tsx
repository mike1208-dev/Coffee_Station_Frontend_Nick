import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Home } from "../../pages/Home";
import { Layout } from "../layout/Layout";
import { LOGIN_ENABLED } from "../../api/authApi";
import { PROFILE_ENABLED } from "../../api/profileApi";
import { ADMIN_ENABLED } from "../../api/adminApi";

// Home stays in the main script: most visits start there, so it shows
// without a second download. Its two sliders load on their own (see Home.tsx).
// Every other page is its own file, downloaded only when the page is opened.
// Our pages use named exports, so each import picks its export as the default.
const Menu = lazy(() => import("../../pages/Menu").then((m) => ({ default: m.Menu })));
const About = lazy(() => import("../../pages/About").then((m) => ({ default: m.About })));
const Contact = lazy(() => import("../../pages/Contact").then((m) => ({ default: m.Contact })));
const Reserve = lazy(() => import("../../pages/Reserve").then((m) => ({ default: m.Reserve })));
const Login = lazy(() => import("../../pages/Login").then((m) => ({ default: m.Login })));
const Register = lazy(() => import("../../pages/Register").then((m) => ({ default: m.Register })));
const Profile = lazy(() => import("../../pages/Profile").then((m) => ({ default: m.Profile })));
const AdminBookings = lazy(() => import("../../pages/admin/Bookings").then((m) => ({ default: m.AdminBookings })));
const AdminOrders = lazy(() => import("../../pages/admin/Orders").then((m) => ({ default: m.AdminOrders })));
const DesignSystem = lazy(() => import("../../pages/DesignSystem").then((m) => ({ default: m.DesignSystem })));
const NotFound = lazy(() => import("../../pages/NotFound").then((m) => ({ default: m.NotFound })));

export const Router = () => {
    return (
        <>
            <BrowserRouter>
                <Routes>
                    <Route element={<Layout/>}>
                        <Route path="/" element={<Home/>}/>
                        <Route path="/design_system" element={<DesignSystem />}/>
                        <Route path="/menu" element={<Menu/>}/>
                        <Route path="/about" element={<About/>}/>
                        <Route path="/contact" element={<Contact/>}/>
                        <Route path="/reserve" element={<Reserve/>}/>
                        {LOGIN_ENABLED && <Route path="/login" element={<Login/>}/>}
                        {LOGIN_ENABLED && <Route path="/register" element={<Register/>}/>}
                        {PROFILE_ENABLED && <Route path="/profile" element={<Profile/>}/>}
                        {ADMIN_ENABLED && <Route path="/admin" element={<AdminBookings/>}/>}
                        {ADMIN_ENABLED && <Route path="/admin/orders" element={<AdminOrders/>}/>}
                        <Route path="*" element={<NotFound/>}/>
                    </Route>
                </Routes>
            </BrowserRouter>
        </>
    );
}