// Dynamic Expo config. Reads EXPO_PUBLIC_API_URL so the API base URL is
// configurable per machine without editing code.
// Docs: https://docs.expo.dev/workflow/configuration/
const API_URL = process.env.EXPO_PUBLIC_API_URL || "";

module.exports = {
  expo: {
    name: "DzStore",
    slug: "dzstore-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    scheme: "dzstore",
    // Indigo brand splash (kept simple so Expo Go shows a clean launch).
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#4f46e5",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.dzstore.app",
    },
    android: {
      package: "com.dzstore.app",
      adaptiveIcon: {
        backgroundColor: "#4f46e5",
        foregroundImage: "./assets/android-icon-foreground.png",
        backgroundImage: "./assets/android-icon-background.png",
        monochromeImage: "./assets/android-icon-monochrome.png",
      },
      // NOTE: cleartext HTTP is allowed here only because the lab backend is
      // often reached over plain HTTP on the LAN (http://192.168.x.x:4000).
      // For a production release, move to HTTPS (Render) and set this to false.
      usesCleartextTraffic: true,
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    extra: {
      // Exposed to the app via Constants.expoConfig.extra (fallback to the
      // EXPO_PUBLIC_* process env which Expo inlines automatically).
      apiUrl: API_URL,
    },
  },
};
