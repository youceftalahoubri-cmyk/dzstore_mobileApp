import React from "react";
import { Text, View, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { money } from "../utils/format";

// Price with optional compare-at (struck through) and size variants.
export default function Price({ value, compareAtPrice, size = "md", color = colors.textStrong }) {
  const hasCompare = Number(compareAtPrice) > value;
  const fontSize = size === "lg" ? 24 : size === "sm" ? 14 : 18;
  return (
    <View style={styles.row}>
      <Text style={[styles.price, { fontSize, color }]} numberOfLines={1}>
        {money(value)}
      </Text>
      {hasCompare && (
        <Text style={styles.compare}>{money(compareAtPrice)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "baseline", gap: 6, flexWrap: "wrap" },
  price: { fontWeight: "800" },
  compare: { fontSize: 13, color: colors.muted, textDecorationLine: "line-through" },
});
