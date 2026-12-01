import { productsStore } from "../../../store/productsStore";
import { Button } from "../buttons/Button";

// Shows "loading" or an error with a retry button. Shows nothing once products are loaded.
export const ProductsStatus = () => {
    const isLoading = productsStore((state) => state.isLoading);
    const error = productsStore((state) => state.error);
    const loadProducts = productsStore((state) => state.loadProducts);

    if (isLoading) {
        return <p className="text-center text-coffee-800/80 py-12">Loading products...</p>;
    }

    if (error) {
        return (
            <div className="text-center py-12 space-y-4">
                <p className="text-terracotta font-medium">{error}</p>
                <Button content="Try again" className="flRound_dark_btn" onClick={() => {loadProducts();}}/>
            </div>
        );
    }

    return null;
};
