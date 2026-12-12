// Secure and persistent storage helpers.
// - The JWT goes in expo-secure-store (encrypted, works in Expo Go).
// - Cart and cached user go in AsyncStorage (plain key/value, larger payloads).
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "dzstore_token"; // SecureStore
const USER_KEY = "dzstore_user"; // AsyncStorage (non-sensitive cache)
const CART_KEY = "dzstore_cart"; // AsyncStorage

// ---- Token (SecureStore) ----
export async function getToken() {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setToken(token) {
  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// ---- Cached user (AsyncStorage) ----
export async function getCachedUser() {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setCachedUser(user) {
  if (user) await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  else await AsyncStorage.removeItem(USER_KEY);
}

// ---- Cart (AsyncStorage) ----
export async function getCart() {
  try {
    const raw = await AsyncStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function setCart(items) {
  await AsyncStorage.setItem(CART_KEY, JSON.stringify(items));
}

// Remove everything tied to the current session. The cart is intentionally
// kept (a shopper expects their cart to survive logout), matching the web app.
export async function clearSession() {
  await setToken(null);
  await setCachedUser(null);
}
