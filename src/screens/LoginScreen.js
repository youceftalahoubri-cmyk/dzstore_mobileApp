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
import { AppError, toMessage } from "../api/client";
import { validateLogin, hasErrors } from "../utils/validation";
import { colors } from "../theme/colors";
import { typography, minTouch } from "../theme/typography";
import Input from "../components/Input";
import PrimaryButton from "../components/PrimaryButton";

const DEMO = { email: "yasmine@example.com", password: "Customer@123" };

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (loading) return;
    setServerError("");
    const validation = validateLogin(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    setLoading(true);
    try {
      await signIn({ email: form.email.trim(), password: form.password });
      // RootNavigator reacts to the auth state and swaps to the main tabs.
    } catch (error) {
      // Network / 4xx / 5xx are all normalized by the Axios layer.
      setServerError(toMessage(error, "Could not sign in. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const useDemo = () => {
    setForm(DEMO);
    setErrors({});
    setServerError("");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <View style={styles.logo}>
              <Ionicons name="cart" size={30} color="#fff" />
            </View>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in to track orders, save favourites and check out faster.
            </Text>
          </View>

          {serverError ? (
            <View style={styles.alert} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.alertText}>{serverError}</Text>
            </View>
          ) : null}

          <Input
            label="Email address"
            value={form.email}
            onChangeText={update("email")}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            error={errors.email}
            editable={!loading}
          />

          <View>
            <Text style={styles.labelPad}>Password</Text>
            <View style={styles.passwordRow}>
              <Input
                value={form.password}
                onChangeText={update("password")}
                placeholder="Your password"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                error={errors.password}
                editable={!loading}
                style={styles.passwordInput}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={8}
                style={styles.eyeBtn}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? "Hide password" : "Show password"}
              >
                <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color={colors.muted} />
              </Pressable>
            </View>
          </View>

          <PrimaryButton title="Sign in" onPress={submit} loading={loading} />

          <View style={styles.demoBox}>
            <Text style={styles.demoLabel}>TRY A DEMO ACCOUNT</Text>
            <PrimaryButton
              title="Use demo account"
              onPress={useDemo}
              variant="secondary"
              disabled={loading}
              icon={<Ionicons name="person-circle-outline" size={18} color={colors.primary} />}
            />
            <Text style={styles.demoHint}>
              Fills the form with the customer demo. Then press Sign in.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to DzStore? </Text>
            <Pressable onPress={() => navigation.navigate("Register")} accessibilityRole="link">
              <Text style={styles.link}>Create an account</Text>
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
  content: { padding: 24, gap: 14, flexGrow: 1, justifyContent: "center" },
  hero: { alignItems: "center", gap: 8, marginBottom: 8 },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  title: { ...typography.h1, color: colors.textStrong },
  subtitle: { ...typography.body, color: colors.muted, textAlign: "center", maxWidth: 320 },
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
  labelPad: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  passwordRow: { flexDirection: "row", alignItems: "flex-start" },
  passwordInput: { flex: 1, paddingRight: 44 },
  eyeBtn: {
    position: "absolute",
    right: 4,
    top: 0,
    width: 40,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  demoBox: {
    marginTop: 6,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d9dcea",
    borderStyle: "dashed",
    backgroundColor: "#fbfbff",
    gap: 10,
  },
  demoLabel: { ...typography.eyebrow, color: colors.muted },
  demoHint: { fontSize: 11, color: colors.muted, lineHeight: 16 },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 6 },
  footerText: { ...typography.body, color: colors.muted },
  link: { ...typography.body, color: colors.primary, fontWeight: "700", minHeight: minTouch, lineHeight: minTouch },
});
