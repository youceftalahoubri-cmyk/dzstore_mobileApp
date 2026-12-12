import React from "react";
import { View, Text, StyleSheet, FlatList, Image, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";
import { resolveImage } from "../utils/image";
import { money, FREE_SHIPPING_THRESHOLD } from "../utils/format";
import EmptyState from "../components/EmptyState";
import PrimaryButton from "../components/PrimaryButton";
import QuantityStepper from "../components/QuantityStepper";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

function CartLine({ item, onChangeQty, onRemove }) {
  const uri = resolveImage(item.imageUrl);
  return (
    <View style={styles.line}>
      <View style={styles.thumb}>
        {uri ? (
          <Image source={{ uri }} style={styles.thumbImg} resizeMode="contain" accessibilityLabel={item.name} />
        ) : (
          <Ionicons name="image-outline" size={26} color="#a5b4fc" />
        )}
      </View>
      <View style={styles.lineInfo}>
        <Text style={styles.lineName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.lineUnit}>{money(item.price)} each</Text>
        <View style={styles.lineActions}>
          <QuantityStepper
            size="sm"
            value={item.quantity}
            max={item.stock || 99}
            onChange={(q) => onChangeQty(item.id, q)}
          />
          <Pressable
            onPress={() => onRemove(item.id)}
            hitSlop={8}
            style={styles.removeBtn}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.name}`}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </Pressable>
        </View>
      </View>
      <Text style={styles.lineTotal}>{money(item.price * item.quantity)}</Text>
    </View>
  );
}

export default function CartScreen({ navigation }) {
  const { items, subtotal, shipping, total, setQuantity, remove } = useCart();
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <EmptyState
          icon="bag-outline"
          title="Your cart is empty"
          message="Find something you love in the shop."
          action={
            <PrimaryButton
              title="Browse the shop"
              onPress={() => navigation.navigate("ShopTab", { screen: "Products" })}
              style={{ marginTop: 8 }}
            />
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.shipBanner}>
            <Ionicons
              name={remaining > 0 ? "car-outline" : "checkmark-circle"}
              size={18}
              color={remaining > 0 ? colors.primary : colors.success}
            />
            <Text style={styles.shipText}>
              {remaining > 0 ? (
                <>You&apos;re <Text style={styles.bold}>{money(remaining)}</Text> away from free delivery.</>
              ) : (
                <>Your order qualifies for <Text style={styles.bold}>free delivery</Text>.</>
              )}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CartLine item={item} onChangeQty={setQuantity} onRemove={remove} />
        )}
        ListFooterComponent={
          <View style={styles.summary}>
            <Row label="Subtotal" value={money(subtotal)} />
            <Row label="Delivery" value={shipping === 0 ? "Free" : money(shipping)} />
            <View style={styles.divider} />
            <Row label="Total" value={money(total)} strong />
            <PrimaryButton
              title="Proceed to checkout"
              onPress={() => navigation.navigate("Checkout")}
              style={{ marginTop: 12 }}
              icon={<Ionicons name="arrow-forward" size={18} color="#fff" />}
            />
            <PrimaryButton
              title="Continue shopping"
              variant="ghost"
              onPress={() => navigation.navigate("ShopTab", { screen: "Products" })}
              style={{ marginTop: 8 }}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

function Row({ label, value, strong }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, strong && styles.rowStrong]}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.rowStrong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  list: { padding: 16, gap: 12, paddingBottom: 32 },
  shipBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
  },
  shipText: { fontSize: 13, color: colors.muted, flex: 1 },
  bold: { fontWeight: "700", color: colors.text },
  line: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: "#f3f4f8",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  thumbImg: { width: "100%", height: "100%" },
  lineInfo: { flex: 1, gap: 3, minWidth: 0 },
  lineName: { fontSize: 14, fontWeight: "600", color: colors.text },
  lineUnit: { fontSize: 12, color: colors.muted },
  lineActions: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  removeBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  lineTotal: { fontSize: 14, fontWeight: "700", color: colors.textStrong },
  summary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    marginTop: 4,
  },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5 },
  rowLabel: { fontSize: 14, color: colors.muted },
  rowValue: { fontSize: 14, color: colors.text },
  rowStrong: { fontWeight: "800", color: colors.textStrong, fontSize: 16 },
  divider: { height: 1, backgroundColor: colors.borderSoft, marginVertical: 8 },
  // price row (unused here but Price component imported for ProductCard parity)
});
