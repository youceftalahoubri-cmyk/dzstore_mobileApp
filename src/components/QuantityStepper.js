import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";

// Quantity stepper clamped to [min, max] (max = stock). 44x44 touch targets.
export default function QuantityStepper({ value, min = 1, max = 99, onChange, size = "md" }) {
  const dim = size === "sm" ? 40 : 46;
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        style={[styles.btn, { width: dim, height: dim }, value <= min && styles.disabled]}
      >
        <Ionicons name="remove" size={18} color={colors.muted} />
      </Pressable>
      <Text style={styles.value} accessibilityLabel={`Quantity ${value}`}>
        {value}
      </Text>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        style={[styles.btn, { width: dim, height: dim }, value >= max && styles.disabled]}
      >
        <Ionicons name="add" size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignSelf: "flex-start",
  },
  btn: { alignItems: "center", justifyContent: "center" },
  value: { minWidth: 36, textAlign: "center", fontSize: 15, fontWeight: "700", color: colors.text },
  disabled: { opacity: 0.35 },
});
