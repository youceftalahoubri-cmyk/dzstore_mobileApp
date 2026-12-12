import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { toMessage } from "../api/client";
import { validateRegister, hasErrors } from "../utils/validation";
import { colors } from "../theme/colors";
import { typography, minTouch } from "../theme/typography";
import Input from "../components/Input";
import PrimaryButton from "../components/PrimaryButton";

export default function RegisterScreen({ navigation }) {
  const { signUp } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (loading) return;
    setServerError("");
    const validation = validateRegister(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    setLoading(true);
    try {
      // The API returns a token on register, so the user is auto-logged in.
      await signUp({ name: form.name.trim(), email: form.email.trim(), password: form.password });
    } catch (error) {
      setServerError(toMessage(error, "Could not create your account. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.back}
            accessibilityRole="button"
            accessibilityLabel="Back to sign in"
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>

          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Faster checkout, order tracking and members-only offers.</Text>

          {serverError ? (
            <View style={styles.alert} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.alertText}>{serverError}</Text>
            </View>
          ) : null}

          <Input
            label="Full name"
            value={form.name}
            onChangeText={update("name")}
            placeholder="Yasmine Ait Ali"
            autoCapitalize="words"
            autoComplete="name"
            error={errors.name}
            editable={!loading}
          />
          <Input
            label="Email address"
            value={form.email}
            onChangeText={update("email")}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
            editable={!loading}
          />
          <Input
            label="Password"
            value={form.password}
            onChangeText={update("password")}
            placeholder="At least 6 characters"
            secureTextEntry
            autoCapitalize="none"
            error={errors.password}
            editable={!loading}
          />
          <Input
            label="Confirm password"
            value={form.confirm}
            onChangeText={update("confirm")}
            placeholder="Repeat password"
            secureTextEntry
            autoCapitalize="none"
            error={errors.confirm}
            editable={!loading}
          />

          <PrimaryButton title="Create account" onPress={submit} loading={loading} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => navigation.navigate("Login")} accessibilityRole="link">
              <Text style={styles.link}>Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: { padding: 24, gap: 14 },
  back: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: minTouch },
  backText: { fontSize: 14, color: colors.text, fontWeight: "600" },
  title: { ...typography.h1, color: colors.textStrong, marginTop: 4 },
  subtitle: { ...typography.body, color: colors.muted, marginBottom: 6 },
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
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 6 },
  footerText: { ...typography.body, color: colors.muted },
  link: { ...typography.body, color: colors.primary, fontWeight: "700", minHeight: minTouch, lineHeight: minTouch },
});
