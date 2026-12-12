import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";

// Compact star rating, e.g. ★ 4.7 (128). Matches the web "compact" rating.
export default function Rating({ value = 0, count }) {
  return (
    <View style={styles.row} accessibilityLabel={`Rating ${Number(value).toFixed(1)} out of 5`}>
      <Ionicons name="star" size={13} color={colors.star} />
      <Text style={styles.value}>{Number(value || 0).toFixed(1)}</Text>
      {count !== undefined && count !== null && <Text style={styles.count}>({count})</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 3 },
  value: { fontSize: 12, fontWeight: "700", color: "#374151" },
  count: { fontSize: 12, color: colors.muted },
});
