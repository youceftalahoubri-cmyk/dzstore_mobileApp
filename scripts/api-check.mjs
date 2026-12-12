#!/usr/bin/env node
// Simple API checker for the DzStore backend — no dependencies (Node 18+ fetch).
//
// Usage:
//   node scripts/api-check.mjs
//   node scripts/api-check.mjs http://192.168.1.20:4000/api
//   npm run api-check
//
// It reads EXPO_PUBLIC_API_URL from .env if present, otherwise uses the
// argument or defaults to http://localhost:4000/api.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function readEnvFile() {
  try {
    const text = readFileSync(join(root, ".env"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*EXPO_PUBLIC_API_URL\s*=\s*(.+)\s*$/);
      if (match) return match[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no .env file */
  }
  return "";
}

const BASE = (process.argv[2] || process.env.EXPO_PUBLIC_API_URL || readEnvFile() || "http://localhost:4000/api").replace(/\/$/, "");
const DEMO = { email: "yasmine@example.com", password: "Customer@123" };

const results = [];
function record(name, ok, detail = "") {
  results.push({ name, ok });
  const tag = ok ? "PASS" : "FAIL";
  console.log(`${tag}  ${name}${detail ? `  — ${detail}` : ""}`);
}

async function main() {
  console.log(`\nDzStore API check → ${BASE}\n`);

  // 1) Health
  try {
    const res = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(65000) });
    const body = await res.json().catch(() => ({}));
    record("GET /health", res.status === 200 && body.success === true, `status ${res.status}, db=${body?.database?.connected ?? "?"}`);
  } catch (error) {
    record("GET /health", false, error.message);
  }

  // 2) Products list
  let firstProduct = null;
  try {
    const res = await fetch(`${BASE}/products?limit=3`, { signal: AbortSignal.timeout(65000) });
    const body = await res.json().catch(() => ({}));
    const ok = res.status === 200 && body.success === true && Array.isArray(body.items) && body.items.length > 0;
    firstProduct = ok ? body.items[0] : null;
    record("GET /products", ok, `status ${res.status}, items ${body.items?.length ?? 0}, total ${body.total ?? "?"}`);
  } catch (error) {
    record("GET /products", false, error.message);
  }

  // 3) Product details
  if (firstProduct?.id) {
    try {
      const res = await fetch(`${BASE}/products/${firstProduct.id}`, { signal: AbortSignal.timeout(65000) });
      const body = await res.json().catch(() => ({}));
      record("GET /products/:id", res.status === 200 && body.success === true && body.product?.id === firstProduct.id, `status ${res.status}, name "${body.product?.name ?? ""}"`);
    } catch (error) {
      record("GET /products/:id", false, error.message);
    }
  } else {
    record("GET /products/:id", false, "no product id from list");
  }

  // 4) Login with the demo account
  let token = null;
  try {
    const res = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(DEMO),
      signal: AbortSignal.timeout(65000),
    });
    const body = await res.json().catch(() => ({}));
    token = body.token || null;
    record("POST /auth/login", res.status === 200 && body.success === true && Boolean(token), `status ${res.status}, user ${body.user?.email ?? "?"}`);
  } catch (error) {
    record("POST /auth/login", false, error.message);
  }

  // 5) Authenticated /auth/me with the token
  if (token) {
    try {
      const res = await fetch(`${BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(65000),
      });
      const body = await res.json().catch(() => ({}));
      record("GET /auth/me (Bearer)", res.status === 200 && body.success === true, `status ${res.status}, ${body.user?.email ?? "?"}`);
    } catch (error) {
      record("GET /auth/me (Bearer)", false, error.message);
    }

    // 6) Orders list (protected)
    try {
      const res = await fetch(`${BASE}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(65000),
      });
      const body = await res.json().catch(() => ({}));
      record("GET /orders (Bearer)", res.status === 200 && body.success === true, `status ${res.status}, orders ${body.total ?? "?"}`);
    } catch (error) {
      record("GET /orders (Bearer)", false, error.message);
    }
  } else {
    record("GET /auth/me (Bearer)", false, "no token (login failed)");
    record("GET /orders (Bearer)", false, "no token (login failed)");
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed${failed ? " — SOME FAILED" : " — OK"}\n`);
  process.exitCode = failed ? 1 : 0;
}

main().catch((error) => {
  console.error("Unexpected error:", error.message);
  process.exitCode = 1;
});
