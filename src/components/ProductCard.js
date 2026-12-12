import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Image, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { resolveImage } from "../utils/image";
import { discountPercent, stockState } from "../utils/format";
import Price from "./Price";
import Rating from "./Rating";

// A memoized product card for the 2-column grid in ProductsScreen.
function ProductCard({ product, onPress, onAdd }) {
  const [failed, setFailed] = useState(false);
  const uri = resolveImage(product.imageUrl || product.image);
  const discount = discountPercent(product.price, product.compareAtPrice);
  const stock = stockState(product.stock);

  useEffect(() => setFailed(false), [uri]);

  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress?.(product)}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${product.category}`}
    >
      <View style={styles.media}>
        {uri && !failed ? (
          <Image
            source={{ uri }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setFailed(true)}
            accessibilityLabel={product.name}
          />
        ) : (
          <View style={styles.fallback}>
            <Ionicons name="image-outline" size={34} color="#a5b4fc" />
          </View>
        )}
        <View style={styles.badges}>
          {discount > 0 && <Text style={[styles.badge, styles.sale]}>-{discount}%</Text>}
          {stock === "out" ? (
            <Text style={[styles.badge, styles.muted]}>Sold out</Text>
          ) : stock === "low" ? (
            <Text style={[styles.badge, styles.low]}>Only {product.stock} left</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Rating value={product.rating} count={product.reviewsCount} />
        <View style={styles.foot}>
          <Price value={product.price} compareAtPrice={product.compareAtPrice} size="sm" />
          {onAdd ? (
            <Pressable
              onPress={() => onAdd(product)}
              disabled={stock === "out"}
              hitSlop={6}
              style={[styles.addBtn, stock === "out" && styles.addDisabled]}
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name} to cart`}
            >
              <Ionicons name="add" size={18} color={colors.primary} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  media: { aspectRatio: 1, backgroundColor: "#fff", position: "relative" },
  image: { width: "100%", height: "100%" },
  fallback: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4f8" },
  badges: { position: "absolute", top: 8, left: 8, flexDirection: "row", flexWrap: "wrap", gap: 4 },
  badge: {
    fontSize: 10,
    fontWeight: "700",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
  sale: { backgroundColor: colors.primary, color: "#fff" },
  low: { backgroundColor: "#fff7ed", color: "#c2410c", borderWidth: 1, borderColor: "#fed7aa" },
  muted: { backgroundColor: "#f3f4f6", color: "#6b7280" },
  body: { padding: 10, gap: 3 },
  category: { fontSize: 10, fontWeight: "700", letterSpacing: 0.6, color: colors.muted, textTransform: "uppercase" },
  name: { fontSize: 13, fontWeight: "600", color: colors.text, lineHeight: 18, minHeight: 36 },
  foot: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  addDisabled: { opacity: 0.35 },
});

export default React.memo(ProductCard);
