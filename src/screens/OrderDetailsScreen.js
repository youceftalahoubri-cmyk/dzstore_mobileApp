import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { fetchOrder } from "../api/orders";
import { toMessage } from "../api/client";
import { resolveImage } from "../utils/image";
import { formatDateTime, money } from "../utils/format";
import LoadingView from "../components/LoadingView";
import ErrorView from "../components/ErrorView";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

const STEPS = [
  { key: "pending", label: "Placed", icon: "checkmark-circle" },
  { key: "paid", label: "Paid", icon: "card" },
  { key: "shipped", label: "Shipped", icon: "car" },
  { key: "delivered", label: "Delivered", icon: "cube" },
];

export default function OrderDetailsScreen({ route }) {
  const { id } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { order: o } = await fetchOrder(id);
      setOrder(o);
    } catch (err) {
      setError(toMessage(err, "Couldn't load this order."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !order) return <LoadingView label="Loading order..." />;
  if (error && !order) return <ErrorView title="Order unavailable" message={error} onRetry={load} />;
  if (!order) return <LoadingView />;

  const currentIndex = STEPS.findIndex((s) => s.key === order.status);
  const cancelled = order.status === "cancelled";

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <Text style={styles.ref}>{order.reference}</Text>
          <Text style={styles.date}>Placed {formatDateTime(order.createdAt)}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery status</Text>
          {cancelled ? (
            <View style={styles.cancelled}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.cancelledText}>This order has been cancelled.</Text>
            </View>
          ) : (
            <View style={styles.timeline}>
              {STEPS.map((step, index) => {
                const done = index <= currentIndex;
                return (
                  <View style={styles.timelineStep} key={step.key}>
                    <View style={[styles.timelineDot, done && styles.timelineDotDone]}>
                      <Ionicons name={step.icon} size={14} color={done ? "#fff" : colors.muted} />
                    </View>
                    <Text style={[styles.timelineLabel, done && styles.timelineLabelDone]}>{step.label}</Text>
                    {index < STEPS.length - 1 && (
                      <View style={[styles.timelineBar, index < currentIndex && styles.timelineBarDone]} />
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Items ({order.itemCount})</Text>
          {(order.items || []).map((line) => {
            const uri = resolveImage(line.imageUrl);
            return (
              <View style={styles.item} key={line.id}>
                <View style={styles.itemThumb}>
                  {uri ? (
                    <Image source={{ uri }} style={styles.itemImg} resizeMode="contain" />
                  ) : (
                    <Ionicons name="image-outline" size={20} color="#a5b4fc" />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {line.name}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {money(line.price)} × {line.quantity}
                  </Text>
                </View>
                <Text style={styles.itemTotal}>{money(line.price * line.quantity)}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Delivery address</Text>
          <Text style={styles.addrStrong}>{order.shipping.name}</Text>
          <Text style={styles.addrText}>{order.shipping.address}</Text>
          <Text style={styles.addrText}>
            {order.shipping.city} {order.shipping.zip}
          </Text>
          <Text style={styles.addrText}>{order.shipping.country}</Text>
          {order.shipping.phone ? <Text style={styles.addrText}>{order.shipping.phone}</Text> : null}
          {order.notes ? (
            <View style={styles.notes}>
              <Text style={styles.notesLabel}>Delivery notes</Text>
              <Text style={styles.addrText}>{order.notes}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Summary</Text>
          <Row label="Subtotal" value={money(order.subtotal)} />
          <Row label="Delivery" value={order.shippingFee === 0 ? "Free" : money(order.shippingFee)} />
          <View style={styles.divider} />
          <Row label="Total" value={money(order.total)} strong />
          <View style={styles.payNote}>
            <Ionicons name="wallet-outline" size={15} color={colors.muted} />
            <Text style={styles.payNoteText}>Cash on delivery</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, strong }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.strong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  head: { gap: 2 },
  ref: { ...typography.h2, color: colors.textStrong },
  date: { fontSize: 12, color: colors.muted },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  cardTitle: { ...typography.h3, color: colors.textStrong },
  timeline: { flexDirection: "row", marginTop: 4 },
  timelineStep: { flex: 1, alignItems: "center", position: "relative" },
  timelineDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#eef0f7",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  timelineDotDone: { backgroundColor: colors.primary },
  timelineLabel: { marginTop: 6, fontSize: 10, color: colors.muted, textAlign: "center" },
  timelineLabelDone: { color: colors.text, fontWeight: "700" },
  timelineBar: {
    position: "absolute",
    top: 14,
    left: "55%",
    right: "-45%",
    height: 2,
    backgroundColor: "#e5e7eb",
  },
  timelineBarDone: { backgroundColor: colors.primary },
  cancelled: { flexDirection: "row", alignItems: "center", gap: 8 },
  cancelledText: { color: colors.danger, fontSize: 13 },
  item: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
  itemThumb: {
    width: 48,
    height: 48,
    borderRadius: 9,
    backgroundColor: "#f3f4f8",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  itemImg: { width: "100%", height: "100%" },
  itemName: { fontSize: 13, fontWeight: "600", color: colors.text },
  itemMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
  itemTotal: { fontSize: 13, fontWeight: "700", color: colors.textStrong },
  addrStrong: { fontSize: 14, fontWeight: "700", color: colors.textStrong },
  addrText: { fontSize: 13, color: colors.muted, marginTop: 1 },
  notes: { marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderColor: colors.borderSoft },
  notesLabel: { fontSize: 12, fontWeight: "700", color: colors.text },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  rowLabel: { fontSize: 14, color: colors.muted },
  rowValue: { fontSize: 14, color: colors.text },
  strong: { fontWeight: "800", color: colors.textStrong, fontSize: 16 },
  divider: { height: 1, backgroundColor: colors.borderSoft, marginVertical: 4 },
  payNote: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  payNoteText: { fontSize: 12, color: colors.muted },
});
