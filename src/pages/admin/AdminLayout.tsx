import type { ReactNode } from "react";
import { Navigate, NavLink, useLocation } from "react-router-dom";
import { authStore } from "../../store/authStore";
import { LOGIN_PATH } from "../../shared/lib/loginLinkState";

const TAB_CLASS = "px-4 py-2 rounded-xl font-bold text-smTxt text-coffee-900 transition-colors";
const ACTIVE_TAB_CLASS = `${TAB_CLASS} bg-coffee-900 text-white`;

// The frame of every admin page: only for the admin, with links between the admin pages.
// Hiding the page is only for comfort: the server checks the role on every request.
export const AdminLayout = ({ title, children }: { title: string, children: ReactNode }) => {
    const location = useLocation();
    const user = authStore((state) => state.user);
    const isCheckingSession = authStore((state) => state.isCheckingSession);

    if (isCheckingSession) {
        return <AdminShell><p className="text-coffee-900">Loading...</p></AdminShell>;
    }
    if (!user) {
        // After login, the admin comes back to this admin page.
        return <Navigate to={LOGIN_PATH} state={{ from: location.pathname }} replace />;
    }
    if (user.role !== "Admin") {
        return <Navigate to="/" replace />;
    }

    return (
        <AdminShell>
            <nav aria-label="Admin pages" className="flex gap-2 mb-6">
                {/* `end`: "Bookings" is active only on /admin, not on /admin/orders. */}
                <NavLink to="/admin" end className={({ isActive }) => (isActive ? ACTIVE_TAB_CLASS : TAB_CLASS)}>Bookings</NavLink>
                <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? ACTIVE_TAB_CLASS : TAB_CLASS)}>Orders</NavLink>
            </nav>
            <h1 className="text-smTtl sm:text-Ttl font-serif font-bold text-coffee-900 leading-tight mb-6">{title}</h1>
            {children}
        </AdminShell>
    );
};

const AdminShell = ({ children }: { children: ReactNode }) => (
    <main className="py-24 sm:py-32 px-4 sm:px-6">
        <section className="max-w-3xl mx-auto mt-8 sm:mt-12 rounded-[32px] sm:rounded-[40px] shadow-2xl border border-white/20 bg-coffee-900/5 p-6 sm:p-10">
            {children}
        </section>
    </main>
);
