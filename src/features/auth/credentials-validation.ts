/** Client-side auth form checks — mirrors Auth.js Credentials schema floors. */

export const MIN_PASSWORD_LENGTH = 6;

export type AuthFormMode = "login" | "signup";

export type AuthFieldErrors = {
  email?: string;
  password?: string;
  name?: string;
};

export type AuthFormValues = {
  mode: AuthFormMode;
  email: string;
  password: string;
  name?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAuthForm(values: AuthFormValues): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const email = values.email.trim();
  const password = values.password;
  const name = values.name?.trim() ?? "";

  if (!email) {
    errors.email = "Enter your email.";
  } else if (!EMAIL_RE.test(email) || email.length > 200) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Enter a password.";
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (password.length > 200) {
    errors.password = "Password is too long.";
  }

  if (values.mode === "signup" && name.length > 100) {
    errors.name = "Name is too long.";
  }

  return errors;
}

export function hasAuthFieldErrors(errors: AuthFieldErrors): boolean {
  return Boolean(errors.email || errors.password || errors.name);
}

/** Map Auth.js Credentials failures to plain-language copy. */
export function authSubmitErrorMessage(
  mode: AuthFormMode,
  resultError?: string | null,
): string {
  if (mode === "signup") {
    return "Couldn’t create that account. Try a different email, or sign in if you already registered.";
  }
  if (resultError === "CredentialsSignin") {
    return "Email or password doesn’t match. Check both and try again.";
  }
  return "Couldn’t sign in. Check your email and password.";
}
