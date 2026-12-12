import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import PrimaryButton from "./PrimaryButton";

// Reusable error panel with a Retry action. Shows only the normalized message.
export default function ErrorView({ title = "We couldn't load this", message, onRetry, retryLabel = "Retry" }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Ionicons name="alert-circle-outline" size={26} color={colors.danger} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {onRetry ? (
        <PrimaryButton title={retryLabel} onPress={onRetry} variant="secondary" style={styles.btn} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center", gap: 10, padding: 32 },
  icon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "700", color: colors.textStrong, textAlign: "center" },
  message: { fontSize: 13, color: colors.muted, textAlign: "center", maxWidth: 320, lineHeight: 19 },
  btn: { marginTop: 6, minWidth: 140 },
});
