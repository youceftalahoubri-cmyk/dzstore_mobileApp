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
import { useAuth } from "../context/AuthContext";
import { updateMe } from "../api/auth";
import { toMessage } from "../api/client";
import { hasErrors } from "../utils/validation";
import { useToast } from "../components/Toast";
import Input from "../components/Input";
import PrimaryButton from "../components/PrimaryButton";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";

function initials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

export default function ProfileScreen() {
  const { user, setUser, signOut } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: user?.city || "",
    country: user?.country || "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  const save = async () => {
    if (saving) return;
    setServerError("");
    const validation = {};
    if (!form.name.trim() || form.name.trim().length < 2) validation.name = "Name must be at least 2 characters";
    setErrors(validation);
    if (hasErrors(validation)) return;

    setSaving(true);
    try {
      const { user: updated } = await updateMe({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        country: form.country.trim(),
      });
      await setUser(updated);
      toast.show("Profile updated", "success");
    } catch (error) {
      setServerError(toMessage(error, "Could not update your profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.summary}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(user?.name)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user?.name}</Text>
              <Text style={styles.email}>{user?.email}</Text>
            </View>
            <View style={styles.roleChip}>
              <Text style={styles.roleText}>{user?.role || "customer"}</Text>
            </View>
          </View>

          {serverError ? (
            <View style={styles.alert} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.alertText}>{serverError}</Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Personal details</Text>
            <Input label="Full name" value={form.name} onChangeText={update("name")} error={errors.name} autoCapitalize="words" />
            <Input label="Email address" value={user?.email || ""} editable={false} />
            <Input label="Phone number" value={form.phone} onChangeText={update("phone")} keyboardType="phone-pad" placeholder="+213 ..." />
            <Input label="City" value={form.city} onChangeText={update("city")} placeholder="Algiers" />
            <Input label="Street address" value={form.address} onChangeText={update("address")} placeholder="12 Rue Didouche Mourad" />
            <Input label="Country" value={form.country} onChangeText={update("country")} placeholder="Algeria" />
            <PrimaryButton title="Save changes" onPress={save} loading={saving} style={{ marginTop: 4 }} />
          </View>

          <PrimaryButton
            title="Sign out"
            variant="ghost"
            onPress={signOut}
            icon={<Ionicons name="log-out-outline" size={18} color={colors.danger} />}
            textStyle={{ color: colors.danger }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 18, fontWeight: "800" },
  name: { ...typography.h3, color: colors.textStrong },
  email: { fontSize: 12, color: colors.muted, marginTop: 2 },
  roleChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  roleText: { fontSize: 10, fontWeight: "700", color: colors.primary, textTransform: "uppercase", letterSpacing: 0.6 },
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
  cardTitle: { ...typography.h3, color: colors.textStrong },
});
