import { client } from "./client";

// Auth endpoints. skipAuth avoids attaching a token to public auth calls.
export async function register({ name, email, password }) {
  const { data } = await client.post("/auth/register", { name, email, password }, { skipAuth: true });
  return data; // { success, token, user }
}

export async function login({ email, password }) {
  const { data } = await client.post("/auth/login", { email, password }, { skipAuth: true });
  return data; // { success, token, user }
}

export async function fetchMe() {
  const { data } = await client.get("/auth/me");
  return data; // { success, user }
}

export async function updateMe(patch) {
  const { data } = await client.patch("/auth/me", patch);
  return data; // { success, user }
}
