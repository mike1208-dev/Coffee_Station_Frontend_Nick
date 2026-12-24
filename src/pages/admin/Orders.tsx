import { useEffect, useState } from "react";
import { ORDERS_PAGE_SIZE, type AdminOrder } from "../../api/adminApi";
import { adminStore } from "../../store/adminStore";
import { authStore } from "../../store/authStore";
import { formatPrice } from "../../shared/lib/formatPrice";
import { AdminLayout } from "./AdminLayout";

const PAGE_BUTTON_CLASS = "mdRound_light_btn-time px-4 disabled:opacity-50 disabled:cursor-not-allowed";
const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export const AdminOrders = () => {
    const [date, setDate] = useState(""); // "" = all days
    const [page, setPage] = useState(1);

    const orders = adminStore((state) => state.orders);
    const isLoading = adminStore((state) => state.isLoadingOrders);
    const error = adminStore((state) => state.ordersError);
    const loadOrders = adminStore((state) => state.loadOrders);
    // Load only for the admin, like the bookings page: a visitor or a customer is
    // sent away by AdminLayout and must not call the API first.
    const isAdmin = authStore((state) => state.user?.role === "Admin");

    useEffect(() => {
        if (isAdmin) void loadOrders(page, date || null);
    }, [isAdmin, page, date, loadOrders]);

    // A new day starts again at page 1.
    const changeDate = (newDate: string) => {
        setDate(newDate);
        setPage(1);
    };

    // A full page means there may be more orders on the next one.
    const hasNextPage = orders.length === ORDERS_PAGE_SIZE;

    return (
        <AdminLayout title="Orders">
            <div className="flex flex-wrap items-end gap-3 mb-6">
                <div className="space-y-1.5 grow sm:grow-0">
                    <label className="booking_form_label" htmlFor="orders-day">Day</label>
                    <input
                        type="date"
                        id="orders-day"
                        value={date}
                        onChange={(e) => changeDate(e.target.value)}
                        className="form_input py-3 px-4"
                    />
                </div>
                <button type="button" className={PAGE_BUTTON_CLASS} onClick={() => changeDate("")} disabled={date === ""}>All days</button>
            </div>

            <OrdersList orders={orders} page={page} isLoading={isLoading} error={error} />

            <nav aria-label="Order pages" className="flex items-center justify-between gap-3 mt-6">
                <button type="button" className={PAGE_BUTTON_CLASS} onClick={() => setPage(page - 1)} disabled={page === 1}>Previous page</button>
                <span className="text-coffee-900">Page {page}</span>
                <button type="button" className={PAGE_BUTTON_CLASS} onClick={() => setPage(page + 1)} disabled={!hasNextPage}>Next page</button>
            </nav>
        </AdminLayout>
    );
};

const OrdersList = ({ orders, page, isLoading, error }: { orders: AdminOrder[], page: number, isLoading: boolean, error: string | null }) => {
    if (isLoading) return <p role="status" className="text-coffee-900">Loading orders...</p>;
    if (error) return <p role="alert" className="text-error font-medium">{error}</p>;
    // Page 1 can be full with nothing after it, so a later empty page says "No more".
    if (orders.length === 0) return <p role="status" className="text-coffee-900">{page > 1 ? "No more orders." : "No orders yet."}</p>;

    return (
        <ul className="space-y-3">
            {orders.map((order) => <OrderCard key={order.id} order={order} />)}
        </ul>
    );
};

const OrderCard = ({ order }: { order: AdminOrder }) => (
    <li className="rounded-2xl bg-white/40 border border-white/40 p-4 text-coffee-900">
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <span className="font-bold">{order.orderNumber}</span>
            <span>{order.status}</span>
        </div>
        <p className="text-smTxt">{timeFormat.format(new Date(order.createdAt))}</p>
        <div className="flex flex-wrap gap-x-4 mt-2">
            <span className="font-bold break-all">{order.customerName}</span>
            <a href={`tel:${order.phone}`} className="underline whitespace-nowrap">{order.phone}</a>
        </div>
        <ul className="mt-2 text-smTxt">
            {order.items.map((item, i) => (
                <li key={i}>{item.quantity} × {item.productName} · {formatPrice(item.unitPrice * item.quantity)}</li>
            ))}
        </ul>
        {order.note && <p className="mt-2 text-smTxt break-words">Note: {order.note}</p>}
        <p className="mt-2 font-bold">Total: {formatPrice(order.totalPrice)}</p>
    </li>
);
