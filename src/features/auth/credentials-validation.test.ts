import { describe, expect, it } from "vitest";
import {
  authSubmitErrorMessage,
  hasAuthFieldErrors,
  MIN_PASSWORD_LENGTH,
  validateAuthForm,
} from "@/features/auth/credentials-validation";

describe("validateAuthForm", () => {
  it("requires email and password", () => {
    const errors = validateAuthForm({
      mode: "login",
      email: "  ",
      password: "",
    });
    expect(errors.email).toMatch(/email/i);
    expect(errors.password).toMatch(/password/i);
    expect(hasAuthFieldErrors(errors)).toBe(true);
  });

  it("rejects malformed email", () => {
    const errors = validateAuthForm({
      mode: "login",
      email: "not-an-email",
      password: "abcdef",
    });
    expect(errors.email).toMatch(/valid email/i);
    expect(errors.password).toBeUndefined();
  });

  it(`enforces min password length of ${MIN_PASSWORD_LENGTH}`, () => {
    const errors = validateAuthForm({
      mode: "signup",
      email: "you@email.com",
      password: "12345",
      name: "Alex",
    });
    expect(errors.password).toMatch(new RegExp(`${MIN_PASSWORD_LENGTH}`));
  });

  it("accepts a valid login form", () => {
    const errors = validateAuthForm({
      mode: "login",
      email: "you@email.com",
      password: "secret1",
    });
    expect(errors).toEqual({});
    expect(hasAuthFieldErrors(errors)).toBe(false);
  });
});

describe("authSubmitErrorMessage", () => {
  it("uses signup-specific copy", () => {
    expect(authSubmitErrorMessage("signup")).toMatch(/create/i);
  });

  it("uses credentials copy for login", () => {
    expect(authSubmitErrorMessage("login", "CredentialsSignin")).toMatch(
      /email or password/i,
    );
  });
});
