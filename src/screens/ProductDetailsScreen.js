import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { fetchProduct, fetchRelated } from "../api/products";
import { toMessage } from "../api/client";
import { useCart } from "../context/CartContext";
import { useToast } from "../components/Toast";
import { resolveImage } from "../utils/image";
import { discountPercent, stockState, money } from "../utils/format";
import LoadingView from "../components/LoadingView";
import ErrorView from "../components/ErrorView";
import Price from "../components/Price";
import Rating from "../components/Rating";
import QuantityStepper from "../components/QuantityStepper";
import PrimaryButton from "../components/PrimaryButton";
import ProductCard from "../components/ProductCard";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

export default function ProductDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const { add } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { product: p } = await fetchProduct(id);
      setProduct(p);
      setQuantity(1);
      // Related products are a nice-to-have; a failure must not block the page.
      fetchRelated(id)
        .then((r) => setRelated(r.items || []))
        .catch(() => setRelated([]));
    } catch (err) {
      setError(toMessage(err, "Couldn't load this product."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !product) {
    return <LoadingView label="Loading product..." />;
  }

  if (error && !product) {
    return <ErrorView title="Product unavailable" message={error} onRetry={load} />;
  }

  if (!product) return <LoadingView />;

  const stock = stockState(product.stock);
  const discount = discountPercent(product.price, product.compareAtPrice);
  const uri = resolveImage(product.imageUrl || product.image);

  const onAdd = () => {
    add(product, quantity);
    toast.show(`${quantity} × ${product.name} added to cart`, "success");
  };

  const onBuyNow = () => {
    add(product, quantity);
    navigation.navigate("CartTab", { screen: "Checkout" });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.gallery}>
          {uri && !imgFailed ? (
            <Image
              source={{ uri }}
              style={styles.image}
              resizeMode="contain"
              onError={() => setImgFailed(true)}
              accessibilityLabel={product.name}
            />
          ) : (
            <View style={styles.fallback}>
              <Ionicons name="image-outline" size={48} color="#a5b4fc" />
            </View>
          )}
          <View style={styles.badges}>
            {discount > 0 && <Text style={[styles.badge, styles.sale]}>Save {discount}%</Text>}
            {product.featured && <Text style={[styles.badge, styles.featured]}>Featured</Text>}
          </View>
        </View>

        <View style={styles.info}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.ratingRow}>
            <Rating value={product.rating} count={product.reviewsCount} />
            <StockPill state={stock} stock={product.stock} />
          </View>

          <View style={styles.priceRow}>
            <Price value={product.price} compareAtPrice={product.compareAtPrice} size="lg" />
            {discount > 0 && (
              <Text style={styles.save}>You save {money(Number(product.compareAtPrice) - product.price)}</Text>
            )}
          </View>

          <Text style={styles.description}>{product.description}</Text>

          <View style={styles.purchase}>
            <QuantityStepper
              value={quantity}
              max={Math.max(1, product.stock)}
              onChange={setQuantity}
            />
            <PrimaryButton
              title={stock === "out" ? "Sold out" : "Add to cart"}
              onPress={onAdd}
              disabled={stock === "out"}
              icon={<Ionicons name="bag-add-outline" size={18} color="#fff" />}
              style={styles.addBtn}
            />
          </View>
          <PrimaryButton title="Buy it now" variant="ghost" onPress={onBuyNow} disabled={stock === "out"} />

          <View style={styles.metaCard}>
            <Meta label="Category" value={product.category} />
            <Meta label="Stock" value={`${product.stock} units`} />
            <Meta label="Rating" value={`${Number(product.rating).toFixed(1)} / 5`} />
          </View>
        </View>

        {related.length > 0 && (
          <View style={styles.related}>
            <Text style={styles.relatedTitle}>More in {product.category}</Text>
            <FlatList
              data={related}
              horizontal
              keyExtractor={(item) => item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedList}
              renderItem={({ item }) => (
                <View style={styles.relatedItem}>
                  <ProductCard
                    product={item}
                    onPress={() => navigation.push("ProductDetails", { id: item.id })}
                  />
                </View>
              )}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StockPill({ state, stock }) {
  const map = {
    in: { text: "In stock", color: colors.success, dot: "#10b981" },
    low: { text: `Only ${stock} left`, color: "#c2410c", dot: "#f59e0b" },
    out: { text: "Out of stock", color: colors.danger, dot: "#ef4444" },
  };
  const m = map[state];
  return (
    <View style={styles.pill}>
      <View style={[styles.dot, { backgroundColor: m.dot }]} />
      <Text style={[styles.pillText, { color: m.color }]}>{m.text}</Text>
    </View>
  );
}

function Meta({ label, value }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: 32 },
  gallery: {
    aspectRatio: 1,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: colors.border,
    position: "relative",
  },
  image: { width: "100%", height: "100%" },
  fallback: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f3f4f8" },
  badges: { position: "absolute", top: 12, left: 12, flexDirection: "row", gap: 6 },
  badge: { fontSize: 11, fontWeight: "700", paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, overflow: "hidden" },
  sale: { backgroundColor: colors.primary, color: "#fff" },
  featured: { backgroundColor: colors.primarySoft, color: colors.primary },
  info: { padding: 16, gap: 12 },
  category: { ...typography.eyebrow, color: colors.muted },
  name: { ...typography.h1, color: colors.textStrong, letterSpacing: -0.5 },
  ratingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  pill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontSize: 11, fontWeight: "700" },
  priceRow: { gap: 4 },
  save: { fontSize: 12, fontWeight: "700", color: colors.success },
  description: { ...typography.body, color: colors.text, lineHeight: 21 },
  purchase: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  addBtn: { flex: 1 },
  metaCard: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 12,
    marginTop: 6,
  },
  metaItem: { minWidth: "40%", flexGrow: 1 },
  metaLabel: { fontSize: 11, color: colors.muted },
  metaValue: { fontSize: 13, fontWeight: "600", color: colors.text, marginTop: 2 },
  related: { marginTop: 20 },
  relatedTitle: { ...typography.h2, color: colors.textStrong, paddingHorizontal: 16, marginBottom: 10 },
  relatedList: { paddingHorizontal: 16, gap: 12 },
  relatedItem: { width: 160 },
});
