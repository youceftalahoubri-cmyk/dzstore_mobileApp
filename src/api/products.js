import { client } from "./client";

// GET /api/products with search / category / price / sort / pagination.
// Returns { success, items, total, page, pages, limit, facets }.
export async function fetchProducts(params = {}) {
  // Drop empty values so we don't send "category=" to the API.
  const cleaned = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false)
  );
  const { data } = await client.get("/products", { params: cleaned });
  return data;
}

// GET /api/products/:id -> { success, product }
export async function fetchProduct(id) {
  const { data } = await client.get(`/products/${id}`);
  return data;
}

// GET /api/products/:id/related -> { success, items }
export async function fetchRelated(id) {
  const { data } = await client.get(`/products/${id}/related`);
  return data;
}
