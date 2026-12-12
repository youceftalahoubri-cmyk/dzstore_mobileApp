// Cart state with React Context + useReducer, persisted to AsyncStorage.
// Line items store a snapshot (id, name, price, image, stock) so the cart works
// offline; the server still re-validates stock and recomputes totals at checkout.
import React, { createContext, useContext, useEffect, useReducer, useMemo, useCallback } from "react";
import { getCart, setCart } from "../storage/session";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "../utils/format";

const CartContext = createContext(null);

const initialState = { items: [], ready: false };

const clampQty = (qty, stock) => {
  const limit = Math.max(1, stock ?? 99);
  return Math.max(1, Math.min(limit, qty));
};

function reducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
      return { items: action.items, ready: true };
    case "ADD": {
      const { product, quantity = 1 } = action;
      if (!product || !product.id) return state;
      const stock = product.stock ?? 99;
      const existing = state.items.find((line) => line.id === product.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((line) =>
            line.id === product.id
              ? { ...line, price: product.price, stock, quantity: clampQty(line.quantity + quantity, stock) }
              : line
          ),
        };
      }
      const line = {
        id: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl || product.image,
        category: product.category,
        stock,
        quantity: clampQty(quantity, stock),
      };
      return { ...state, items: [...state.items, line] };
    }
    case "SET_QTY":
      return {
        ...state,
        items: state.items.map((line) =>
          line.id === action.id ? { ...line, quantity: clampQty(action.quantity, line.stock) } : line
        ),
      };
    case "REMOVE":
      return { ...state, items: state.items.filter((line) => line.id !== action.id) };
    case "CLEAR":
      return { ...state, items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load persisted cart once.
  useEffect(() => {
    let active = true;
    (async () => {
      const items = await getCart();
      if (active) dispatch({ type: "HYDRATE", items });
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist on every change (after hydrate).
  useEffect(() => {
    if (state.ready) setCart(state.items);
  }, [state.items, state.ready]);

  const add = useCallback((product, quantity = 1) => dispatch({ type: "ADD", product, quantity }), []);
  const setQuantity = useCallback((id, quantity) => dispatch({ type: "SET_QTY", id, quantity }), []);
  const remove = useCallback((id) => dispatch({ type: "REMOVE", id }), []);
  const clear = useCallback(() => dispatch({ type: "CLEAR" }), []);

  const value = useMemo(() => {
    const count = state.items.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = state.items.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;
    return {
      items: state.items,
      ready: state.ready,
      count,
      subtotal,
      shipping,
      total,
      add,
      setQuantity,
      remove,
      clear,
    };
  }, [state, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
