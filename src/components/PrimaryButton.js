import React from "react";
import { Pressable, Text, ActivityIndicator, StyleSheet, View } from "react-native";
import { colors } from "../theme/colors";
import { minTouch } from "../theme/typography";

// Primary call-to-action button. variant: primary | secondary | ghost | danger.
export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  icon,
  style,
  textStyle,
  accessibilityLabel,
}) {
  const isDisabled = disabled || loading;
  const bg = {
    primary: colors.primary,
    secondary: colors.primarySoft,
    ghost: colors.surface,
    danger: "#dc2626",
  }[variant];
  const color = {
    primary: "#fff",
    secondary: colors.primary,
    ghost: colors.text,
    danger: "#fff",
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.btn,
        { backgroundColor: bg },
        variant === "ghost" && styles.ghostBorder,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text style={[styles.text, { color }, textStyle]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: minTouch,
    borderRadius: 12,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { flexDirection: "row", alignItems: "center", gap: 8 },
  text: { fontSize: 15, fontWeight: "700" },
  ghostBorder: { borderWidth: 1, borderColor: colors.border },
  disabled: { opacity: 0.55 },
});
