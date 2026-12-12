import { client } from "./client";

// POST /api/orders (protected). Body: { items:[{id, quantity}], shipping, notes }.
// The server recomputes prices/totals, so we only send ids and quantities.
export async function createOrder({ items, shipping, notes }) {
  const { data } = await client.post("/orders", { items, shipping, notes });
  return data; // { success, order }
}

// GET /api/orders (protected) -> { success, items, total, page, pages, limit }
export async function fetchOrders(params = {}) {
  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  );
  const { data } = await client.get("/orders", { params: cleaned });
  return data;
}

// GET /api/orders/:id (protected) -> { success, order }
export async function fetchOrder(id) {
  const { data } = await client.get(`/orders/${id}`);
  return data;
}
