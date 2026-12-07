// One format for every price on the site, for example 4.5 -> "$4.50".
const priceFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (price: number) => priceFormat.format(price);
