// Client-side validation mirrors the backend rules so users get instant
// feedback. The server still validates again (never trust the client).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Email is required";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Password is required";
  return errors;
}

export function validateRegister({ name, email, password, confirm }) {
  const errors = {};
  if (!name.trim() || name.trim().length < 2) errors.name = "Name must be at least 2 characters";
  if (!email.trim()) errors.email = "Email is required";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password || password.length < 6) errors.password = "Password must be at least 6 characters";
  if (password !== confirm) errors.confirm = "Passwords do not match";
  return errors;
}

export function validateShipping(shipping) {
  const errors = {};
  if (!shipping.name.trim() || shipping.name.trim().length < 2) errors.name = "Full name is required";
  if (!EMAIL_RE.test((shipping.email || "").trim())) errors.email = "A valid email is required";
  if (!shipping.address.trim() || shipping.address.trim().length < 5) errors.address = "A complete street address is required";
  if (!shipping.city.trim()) errors.city = "City is required";
  if (!(shipping.country || "").trim()) errors.country = "Country is required";
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
