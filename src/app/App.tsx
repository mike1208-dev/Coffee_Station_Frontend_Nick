import { useEffect } from "react";
import { Router } from "./router/Router";
import { productsStore } from "../store/productsStore";

const App = () => {
  const loadProducts = productsStore((state) => state.loadProducts);

  // Load all products once when the app starts.
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <>
      <Router/>
    </>
  );
};

export default App;
