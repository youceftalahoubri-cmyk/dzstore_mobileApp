import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";

// Shown when EXPO_PUBLIC_API_URL is missing: a clear, non-crashing message with
// the exact steps to fix it. Helps during the lab setup.
export default function ConfigErrorScreen({ apiUrl }) {
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.icon}>
          <Ionicons name="warning-outline" size={30} color={colors.danger} />
        </View>
        <Text style={styles.title}>Configuration required</Text>
        <Text style={styles.text}>
          The app does not know where your backend is. Set{" "}
          <Text style={styles.mono}>EXPO_PUBLIC_API_URL</Text> before starting.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Create a .env file at the project root</Text>
          <Text style={styles.code}>EXPO_PUBLIC_API_URL=http://192.168.1.20:4000/api</Text>
          <Text style={styles.cardTitle}>2. Or use your Render URL</Text>
          <Text style={styles.code}>EXPO_PUBLIC_API_URL=https://your-service.onrender.com/api</Text>
          <Text style={styles.cardTitle}>3. Restart the dev server</Text>
          <Text style={styles.code}>npx expo start -c</Text>
        </View>

        <Text style={styles.hint}>
          Tip: on a physical phone never use "localhost" — use your PC&apos;s LAN IP (ipconfig).
          {apiUrl ? ` Current value: ${apiUrl}` : ""}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 24, gap: 14, alignItems: "center" },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 20, fontWeight: "800", color: colors.textStrong },
  text: { fontSize: 14, color: colors.muted, textAlign: "center", lineHeight: 20 },
  mono: { fontFamily: "monospace", color: colors.textStrong },
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 6,
  },
  cardTitle: { fontSize: 13, fontWeight: "700", color: colors.textStrong, marginTop: 6 },
  code: {
    fontFamily: "monospace",
    fontSize: 12,
    color: colors.primaryDark,
    backgroundColor: colors.primarySoft,
    padding: 8,
    borderRadius: 8,
  },
  hint: { fontSize: 12, color: colors.muted, textAlign: "center", lineHeight: 18 },
});
