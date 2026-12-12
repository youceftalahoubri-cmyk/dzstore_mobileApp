import { Platform } from "react-native";

// Typography scale. System font keeps the app light and matches the web app.
export const typography = {
  h1: { fontSize: 26, fontWeight: "800", letterSpacing: -0.6 },
  h2: { fontSize: 20, fontWeight: "700", letterSpacing: -0.4 },
  h3: { fontSize: 16, fontWeight: "700" },
  body: { fontSize: 14, fontWeight: "400", lineHeight: 20 },
  small: { fontSize: 12, fontWeight: "400" },
  label: { fontSize: 13, fontWeight: "600" },
  eyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2, textTransform: "uppercase" },
};

// Minimum touch target recommended by Android/iOS guidelines.
export const minTouch = 44;

export const fontFamily = Platform.select({
  ios: "System",
  android: "sans-serif",
  default: "System",
});
