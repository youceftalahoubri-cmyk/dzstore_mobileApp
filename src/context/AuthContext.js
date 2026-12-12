// Auth state with React Context + useReducer (no Redux — simpler for a course).
//
// Responsibilities:
//  - hydrate on app start: read token from SecureStore, call GET /auth/me;
//  - login / register: store token + user, mirror user in AsyncStorage;
//  - logout: clear token + user (cart is kept);
//  - react to a 401 anywhere in the app by logging out cleanly.
import React, { createContext, useContext, useEffect, useReducer, useCallback, useMemo } from "react";
import { login as apiLogin, register as apiRegister, fetchMe } from "../api/auth";
import { setUnauthorizedHandler, AppError } from "../api/client";
import { getToken, setToken, getCachedUser, setCachedUser, clearSession } from "../storage/session";

const AuthContext = createContext(null);

const initialState = {
  user: null,
  token: null,
  status: "loading", // loading | authenticated | guest
};

function reducer(state, action) {
  switch (action.type) {
    case "HYDRATED":
      return { ...state, user: action.user, token: action.token, status: action.user ? "authenticated" : "guest" };
    case "SIGNED_IN":
      return { ...state, user: action.user, token: action.token, status: "authenticated" };
    case "USER_UPDATED":
      return { ...state, user: action.user };
    case "SIGNED_OUT":
      return { ...initialState, status: "guest" };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Register the global 401 handler once.
  useEffect(() => {
    setUnauthorizedHandler(() => dispatch({ type: "SIGNED_OUT" }));
  }, []);

  // Hydrate session on first mount.
  useEffect(() => {
    let active = true;
    (async () => {
      const token = await getToken();
      if (!token) {
        if (active) dispatch({ type: "HYDRATED", user: null, token: null });
        return;
      }
      // Show a cached user immediately, then verify against the server.
      const cached = await getCachedUser();
      try {
        const { user } = await fetchMe();
        if (!active) return;
        await setCachedUser(user);
        dispatch({ type: "HYDRATED", user, token });
      } catch (error) {
        // Expired/invalid token -> clean logout; network error -> keep cache if any.
        if (active) {
          if (error instanceof AppError && (error.status === 401 || error.status === 403)) {
            await clearSession();
            dispatch({ type: "HYDRATED", user: null, token: null });
          } else {
            dispatch({ type: "HYDRATED", user: cached || null, token });
          }
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const { token, user } = await apiLogin({ email, password });
    await setToken(token);
    await setCachedUser(user);
    dispatch({ type: "SIGNED_IN", user, token });
    return user;
  }, []);

  const signUp = useCallback(async ({ name, email, password }) => {
    const { token, user } = await apiRegister({ name, email, password });
    await setToken(token);
    await setCachedUser(user);
    dispatch({ type: "SIGNED_IN", user, token });
    return user;
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    dispatch({ type: "SIGNED_OUT" });
  }, []);

  const setUser = useCallback(async (user) => {
    await setCachedUser(user);
    dispatch({ type: "USER_UPDATED", user });
  }, []);

  const value = useMemo(
    () => ({ ...state, signIn, signUp, signOut, setUser }),
    [state, signIn, signUp, signOut, setUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
