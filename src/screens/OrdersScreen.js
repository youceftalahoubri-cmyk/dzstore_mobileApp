import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { fetchOrders } from "../api/orders";
import { toMessage } from "../api/client";
import { resolveImage } from "../utils/image";
import { formatDate, money } from "../utils/format";
import LoadingView from "../components/LoadingView";
import ErrorView from "../components/ErrorView";
import EmptyState from "../components/EmptyState";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

const FILTERS = ["all", "pending", "paid", "shipped", "delivered", "cancelled"];
const STATUS_TINT = {
  pending: { bg: "#fff7ed", fg: "#c2410c" },
  paid: { bg: "#eff6ff", fg: "#1d4ed8" },
  shipped: { bg: "#eef2ff", fg: "#4338ca" },
  delivered: { bg: "#ecfdf5", fg: "#047857" },
  cancelled: { bg: "#fef2f2", fg: "#b91c1c" },
};

function StatusBadge({ status }) {
  const tint = STATUS_TINT[status] || STATUS_TINT.pending;
  return (
    <View style={[styles.badge, { backgroundColor: tint.bg }]}>
      <Text style={[styles.badgeText, { color: tint.fg }]}>{status}</Text>
    </View>
  );
}

export default function OrdersScreen({ navigation }) {
  const [status, setStatus] = useState("all");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const loadFirst = useCallback(
    async ({ isRefresh = false } = {}) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const data = await fetchOrders({ status: status === "all" ? undefined : status, page: 1, limit: 10 });
        setItems(data.items || []);
        setPage(data.page || 1);
        setPages(data.pages || 1);
      } catch (err) {
        setError(toMessage(err, "Couldn't load your orders."));
        setItems([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [status]
  );

  useEffect(() => {
    loadFirst();
  }, [loadFirst]);

  const loadMore = async () => {
    if (loadingMore || loading || refreshing || page >= pages) return;
    setLoadingMore(true);
    try {
      const next = page + 1;
      const data = await fetchOrders({ status: status === "all" ? undefined : status, page: next, limit: 10 });
      setItems((prev) => [...prev, ...(data.items || [])]);
      setPage(data.page || next);
      setPages(data.pages || pages);
    } catch {
      /* keep current items */
    } finally {
      setLoadingMore(false);
    }
  };

  const header = (
    <View style={styles.headerWrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setStatus(f)}
            style={[styles.chip, status === f && styles.chipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: status === f }}
            accessibilityLabel={`Filter ${f} orders`}
          >
            <Text style={[styles.chipText, status === f && styles.chipTextActive]}>
              {f === "all" ? "All orders" : f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  if (loading && items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        {header}
        <LoadingView label="Loading orders..." />
      </SafeAreaView>
    );
  }

  if (error && items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        {header}
        <ErrorView title="We couldn't load your orders" message={error} onRetry={() => loadFirst()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadFirst({ isRefresh: true })} tintColor={colors.primary} />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => navigation.navigate("OrderDetails", { id: item.id })}
            accessibilityRole="button"
            accessibilityLabel={`Order ${item.reference}`}
          >
            <View style={styles.cardHead}>
              <View>
                <Text style={styles.ref}>{item.reference}</Text>
                <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
              </View>
              <StatusBadge status={item.status} />
            </View>
            <View style={styles.cardBody}>
              <View style={styles.thumbs}>
                {(item.items || []).slice(0, 4).map((line) => {
                  const uri = resolveImage(line.imageUrl);
                  return uri ? (
                    <Image key={line.id} source={{ uri }} style={styles.thumb} resizeMode="contain" />
                  ) : (
                    <View key={line.id} style={[styles.thumb, styles.thumbFallback]}>
                      <Ionicons name="image-outline" size={16} color="#a5b4fc" />
                    </View>
                  );
                })}
              </View>
              <View style={styles.summaryCol}>
                <Text style={styles.small}>
                  {item.itemCount} {item.itemCount === 1 ? "item" : "items"}
                </Text>
                <Text style={styles.total}>{money(item.total)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title={status === "all" ? "No orders yet" : `No ${status} orders`}
            message={status === "all" ? "Your orders will appear here after checkout." : "Try a different filter."}
            action={
              <PrimaryButton
                title="Browse the shop"
                onPress={() => navigation.navigate("ShopTab", { screen: "Products" })}
                style={{ marginTop: 8 }}
              />
            }
          />
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 20 }} color={colors.primary} /> : null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  headerWrap: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.muted },
  chipTextActive: { color: "#fff" },
  list: { padding: 16, gap: 12, paddingBottom: 32 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  ref: { fontSize: 14, fontWeight: "800", color: colors.textStrong },
  date: { fontSize: 12, color: colors.muted, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  cardBody: { flexDirection: "row", alignItems: "center", gap: 10 },
  thumbs: { flexDirection: "row", gap: 6, flex: 1 },
  thumb: { width: 40, height: 40, borderRadius: 8, backgroundColor: "#f3f4f8" },
  thumbFallback: { alignItems: "center", justifyContent: "center" },
  summaryCol: { alignItems: "flex-end" },
  small: { fontSize: 12, color: colors.muted },
  total: { fontSize: 15, fontWeight: "800", color: colors.textStrong },
});
