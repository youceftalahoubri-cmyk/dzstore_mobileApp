import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { createOrder } from "../api/orders";
import { toMessage } from "../api/client";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { validateShipping, hasErrors } from "../utils/validation";
import { money } from "../utils/format";
import Input from "../components/Input";
import PrimaryButton from "../components/PrimaryButton";
import EmptyState from "../components/EmptyState";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

export default function CheckoutScreen({ navigation }) {
  const { items, subtotal, shipping, total, clear } = useCart();
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    country: user?.country || "Algeria",
    address: user?.address || "",
    city: user?.city || "",
    zip: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const update = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (submitting) return;
    setServerError("");
    const validation = validateShipping(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((line) => ({ id: line.id, quantity: line.quantity })),
        shipping: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          country: form.country.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          zip: form.zip.trim(),
        },
        notes: form.notes.trim(),
      };
      const { order } = await createOrder(payload);
      clear();
      setPlacedOrder(order);
    } catch (error) {
      setServerError(toMessage(error, "Could not place your order. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  // Success screen.
  if (placedOrder) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.successWrap}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark-circle" size={40} color={colors.success} />
          </View>
          <Text style={styles.successTitle}>Order confirmed!</Text>
          <Text style={styles.successText}>
            Thank you. Your cash-on-delivery order{" "}
            <Text style={styles.bold}>{placedOrder.reference}</Text> has been placed.
            We emailed a receipt to {placedOrder.shipping?.email}.
          </Text>
          <PrimaryButton
            title="View my orders"
            onPress={() => navigation.navigate("OrdersTab", { screen: "OrdersList" })}
            style={{ marginTop: 8, alignSelf: "stretch" }}
          />
          <PrimaryButton
            title="Continue shopping"
            variant="ghost"
            onPress={() => navigation.navigate("ShopTab", { screen: "Products" })}
            style={{ marginTop: 8, alignSelf: "stretch" }}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <EmptyState
          icon="bag-outline"
          title="Nothing to check out"
          message="Add a few items to your cart first."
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
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {serverError ? (
            <View style={styles.alert} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.alertText}>{serverError}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Delivery details</Text>
            <Input label="Full name" value={form.name} onChangeText={update("name")} error={errors.name} autoCapitalize="words" />
            <Input label="Email address" value={form.email} onChangeText={update("email")} error={errors.email} keyboardType="email-address" autoCapitalize="none" />
            <Input label="Phone number" value={form.phone} onChangeText={update("phone")} keyboardType="phone-pad" />
            <Input label="Country" value={form.country} onChangeText={update("country")} error={errors.country} />
            <Input label="Street address" value={form.address} onChangeText={update("address")} error={errors.address} />
            <View style={styles.row2}>
              <View style={styles.col}>
                <Input label="City" value={form.city} onChangeText={update("city")} error={errors.city} />
              </View>
              <View style={styles.col}>
                <Input label="Postal code" value={form.zip} onChangeText={update("zip")} keyboardType="number-pad" />
              </View>
            </View>
            <Input
              label="Delivery notes (optional)"
              value={form.notes}
              onChangeText={update("notes")}
              multiline
              numberOfLines={3}
              style={styles.textarea}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Payment method</Text>
            <View style={styles.payment}>
              <Ionicons name="wallet-outline" size={22} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.payStrong}>Cash on delivery</Text>
                <Text style={styles.payText}>Pay the courier when your parcel arrives.</Text>
              </View>
              <Ionicons name="radio-button-on" size={20} color={colors.primary} />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Order summary</Text>
            {items.map((line) => (
              <View style={styles.summaryLine} key={line.id}>
                <Text style={styles.summaryName} numberOfLines={1}>
                  {line.quantity} × {line.name}
                </Text>
                <Text style={styles.summaryVal}>{money(line.price * line.quantity)}</Text>
              </View>
            ))}
            <View style={styles.divider} />
            <SummaryRow label="Subtotal" value={money(subtotal)} />
            <SummaryRow label="Delivery" value={shipping === 0 ? "Free" : money(shipping)} />
            <SummaryRow label="Total" value={money(total)} strong />
          </View>

          <PrimaryButton
            title="Place order"
            onPress={submit}
            loading={submitting}
            icon={<Ionicons name="checkmark" size={18} color="#fff" />}
          />
          <Text style={styles.fineprint}>
            By placing your order you agree to our terms and returns policy.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value, strong }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, strong && styles.strong]}>{label}</Text>
      <Text style={[styles.summaryValue, strong && styles.strong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 10,
    padding: 12,
  },
  alertText: { color: colors.danger, fontSize: 13, flex: 1, lineHeight: 18 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    gap: 12,
  },
  cardTitle: { ...typography.h3, color: colors.textStrong, marginBottom: 2 },
  row2: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },
  textarea: { minHeight: 76, textAlignVertical: "top" },
  payment: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    padding: 14,
  },
  payStrong: { fontSize: 14, fontWeight: "700", color: colors.textStrong },
  payText: { fontSize: 12, color: colors.muted, marginTop: 2 },
  summaryLine: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  summaryName: { fontSize: 13, color: colors.text, flex: 1 },
  summaryVal: { fontSize: 13, color: colors.text },
  divider: { height: 1, backgroundColor: colors.borderSoft, marginVertical: 4 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  summaryLabel: { fontSize: 14, color: colors.muted },
  summaryValue: { fontSize: 14, color: colors.text },
  strong: { fontWeight: "800", color: colors.textStrong, fontSize: 16 },
  fineprint: { fontSize: 11, color: colors.muted, textAlign: "center", lineHeight: 16 },
  successWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28, gap: 12 },
  successIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  successTitle: { ...typography.h1, color: colors.textStrong },
  successText: { ...typography.body, color: colors.muted, textAlign: "center", lineHeight: 20 },
  bold: { fontWeight: "800", color: colors.textStrong },
});
