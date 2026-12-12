import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Pressable,
  ScrollView,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { fetchProducts } from "../api/products";
import { toMessage } from "../api/client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import ProductCard from "../components/ProductCard";
import LoadingView from "../components/LoadingView";
import ErrorView from "../components/ErrorView";
import EmptyState from "../components/EmptyState";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

const LIMIT = 10;
const CATEGORIES = ["All", "Electronics", "Fashion", "Home", "Beauty"];
const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price ↑" },
  { value: "price-desc", label: "Price ↓" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name A–Z" },
];

export default function ProductsScreen({ navigation }) {
  const { add } = useCart();
  const { user, signOut } = useAuth();
  const toast = useToast();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true); // first load
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const requestId = useRef(0);

  // Debounce the search box (350ms) so we don't hit the API per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load the first page whenever filters change.
  const loadFirst = useCallback(
    async ({ isRefresh = false } = {}) => {
      const rid = ++requestId.current;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const data = await fetchProducts({
          search,
          category: category === "All" ? undefined : category,
          sort,
          page: 1,
          limit: LIMIT,
        });
        if (rid !== requestId.current) return; // a newer request superseded this one
        setItems(data.items || []);
        setPage(data.page || 1);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      } catch (err) {
        if (rid !== requestId.current) return;
        setError(toMessage(err, "Couldn't load products."));
        setItems([]);
      } finally {
        if (rid === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [search, category, sort]
  );

  useEffect(() => {
    loadFirst();
  }, [loadFirst]);

  // Infinite scroll: fetch the next page when near the end.
  const loadMore = useCallback(async () => {
    if (loadingMore || loading || refreshing || page >= pages) return;
    setLoadingMore(true);
    try {
      const next = page + 1;
      const data = await fetchProducts({
        search,
        category: category === "All" ? undefined : category,
        sort,
        page: next,
        limit: LIMIT,
      });
      setItems((prev) => [...prev, ...(data.items || [])]);
      setPage(data.page || next);
      setPages(data.pages || pages);
    } catch {
      // Non-blocking: keep the items we already have; user can pull to refresh.
      toast.show("Couldn't load more products.", "error");
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, loading, refreshing, page, pages, search, category, sort, toast]);

  const onAdd = useCallback(
    (product) => {
      add(product, 1);
      toast.show(`${product.name} added to cart`, "success");
    },
    [add, toast]
  );

  const renderItem = useCallback(
    ({ item }) => (
      <ProductCard
        product={item}
        onPress={(p) => navigation.navigate("ProductDetails", { id: p.id })}
        onAdd={onAdd}
      />
    ),
    [navigation, onAdd]
  );

  const header = useMemo(
    () => (
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>THE COLLECTION</Text>
            <Text style={styles.title}>Shop all products</Text>
          </View>
          <Pressable
            onPress={() => signOut()}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            style={styles.iconBtn}
          >
            <Ionicons name="log-out-outline" size={22} color={colors.muted} />
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <View style={styles.searchInputWrap}>
            <TextInput
              style={styles.searchInput}
              value={searchInput}
              onChangeText={setSearchInput}
              placeholder="Search products..."
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              accessibilityLabel="Search products"
            />
          </View>
          {searchInput ? (
            <Pressable onPress={() => setSearchInput("")} hitSlop={8} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: category === c }}
              accessibilityLabel={`Category ${c}`}
            >
              <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {SORTS.map((s) => (
            <Pressable
              key={s.value}
              onPress={() => setSort(s.value)}
              style={[styles.sortChip, sort === s.value && styles.sortChipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: sort === s.value }}
              accessibilityLabel={`Sort by ${s.label}`}
            >
              <Text style={[styles.sortText, sort === s.value && styles.sortTextActive]}>{s.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={styles.resultCount}>
          {loading ? "Loading products..." : `${total} ${total === 1 ? "product" : "products"}`}
          {category !== "All" ? ` in ${category}` : ""}
          {search ? ` for “${search}”` : ""}
        </Text>
      </View>
    ),
    [searchInput, search, category, sort, total, loading, signOut]
  );

  if (loading && items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        {header}
        <LoadingView label="Loading products..." />
      </SafeAreaView>
    );
  }

  if (error && items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        {header}
        <ErrorView title="We couldn't load products" message={error} onRetry={() => loadFirst()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderItem}
        ListHeaderComponent={header}
        columnWrapperStyle={items.length ? styles.column : undefined}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadFirst({ isRefresh: true })} tintColor={colors.primary} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No products match your filters"
            message="Try a different search or category."
            action={
              <PrimaryButton
                title="Clear filters"
                variant="secondary"
                onPress={() => {
                  setSearchInput("");
                  setCategory("All");
                  setSort("newest");
                }}
                style={{ marginTop: 8 }}
              />
            }
          />
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoad}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : null
        }
        initialNumToRender={6}
        windowSize={7}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  listContent: { paddingBottom: 24 },
  header: { paddingHorizontal: 16, paddingTop: 12, gap: 10 },
  topRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  eyebrow: { ...typography.eyebrow, color: colors.primary },
  title: { ...typography.h1, color: colors.textStrong },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  searchInputWrap: { flex: 1 },
  searchInput: { fontSize: 16, color: colors.text, paddingVertical: 10 },
  chips: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 14,
    minHeight: 38,
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.muted },
  chipTextActive: { color: "#fff" },
  sortChip: {
    paddingHorizontal: 12,
    minHeight: 34,
    justifyContent: "center",
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sortChipActive: { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder },
  sortText: { fontSize: 12, fontWeight: "600", color: colors.muted },
  sortTextActive: { color: colors.primary },
  resultCount: { fontSize: 12, color: colors.muted },
  column: { paddingHorizontal: 16, gap: 12 },
  footerLoad: { paddingVertical: 20 },
});
