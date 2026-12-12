// Formatting helpers kept in sync with the web app.

// USD currency, e.g. 129 -> "$129.00"
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (value) => currency.format(Number(value) || 0);

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "—";

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

// Sale percentage when a compare-at price is higher than the price.
export const discountPercent = (price, compareAtPrice) => {
  const compare = Number(compareAtPrice) || 0;
  return compare > price ? Math.round(((compare - price) / compare) * 100) : 0;
};

export const stockState = (stock) => {
  if (stock <= 0) return "out";
  if (stock <= 5) return "low";
  return "in";
};

// Business rules mirrored from the backend (display only — the server
// recomputes totals on order creation; the client never sends prices).
export const FREE_SHIPPING_THRESHOLD = 75;
export const SHIPPING_FEE = 6.99;

export const shippingFor = (subtotal) => (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);
