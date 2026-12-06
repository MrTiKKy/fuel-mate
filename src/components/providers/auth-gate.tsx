"use client";

import { useEffect, useMemo, useState } from "react";
import { signIn } from "next-auth/react";
import { useSession } from "next-auth/react";
import { LoaderCircle, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { APP_NAME } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";
import {
  authSubmitErrorMessage,
  hasAuthFieldErrors,
  MIN_PASSWORD_LENGTH,
  validateAuthForm,
  type AuthFieldErrors,
} from "@/features/auth/credentials-validation";
import {
  clearGuestLocal,
  collectLocalMigratePayload,
  enableGuestLocal,
  isGuestLocal,
  isMigrationCompleted,
  markMigrationCompleted,
  setDataMode,
} from "@/features/auth/local-migrate";
import { hydrateIndexedDbFromCloud } from "@/lib/cloud/hydrate-local";
import { fetchCloudSnapshot } from "@/lib/cloud/client-snapshot";

type AuthGateProps = {
  children: React.ReactNode;
};

type Phase =
  | "loading"
  | "auth"
  | "conflict"
  | "migrating"
  | "ready"
  | "error";

export function AuthGate({ children }: AuthGateProps) {
  const { data: session, status } = useSession();
  const [phase, setPhase] = useState<Phase>("loading");
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [progress, setProgress] = useState("Preparing…");
  const [localCount, setLocalCount] = useState(0);
  const [cloudCount, setCloudCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const userId = session?.user?.id;

  useEffect(() => {
    if (status === "loading") {
      setPhase("loading");
      return;
    }
    if (status === "unauthenticated") {
      setPhase(isGuestLocal() ? "ready" : "auth");
      return;
    }
    if (!userId) {
      setPhase(isGuestLocal() ? "ready" : "auth");
      return;
    }

    // Authenticated session supersedes guest-local opt-in.
    clearGuestLocal();

    let cancelled = false;

    void (async () => {
      try {
        if (isMigrationCompleted(userId)) {
          // Returning cloud users (incl. after a prior guest session) must
          // re-enter cloud mode so ongoing push is enabled (ADR 0004 follow-up).
          setDataMode("cloud");
          setProgress("Downloading your cloud garage…");
          const snapshot = await fetchCloudSnapshot(true);
          await hydrateIndexedDbFromCloud(snapshot);
          if (!cancelled) setPhase("ready");
          return;
        }

        setProgress("Checking data on this device…");
        const local = await collectLocalMigratePayload();
        if (cancelled) return;

        const cloudRes = await fetch("/api/migrate");
        if (!cloudRes.ok) {
          throw new Error(
            "Couldn’t reach your cloud garage. Check your connection and try again.",
          );
        }
        const cloudJson = (await cloudRes.json()) as {
          summary: {
            cars: number;
            fuelEntries: number;
            serviceRecords: number;
            documents: number;
            savedCalculations: number;
          };
        };
        const cloudTotal =
          cloudJson.summary.cars +
          cloudJson.summary.fuelEntries +
          cloudJson.summary.serviceRecords +
          cloudJson.summary.documents +
          cloudJson.summary.savedCalculations;

        setLocalCount(local.localCount);
        setCloudCount(cloudTotal);

        if (local.localCount === 0) {
          markMigrationCompleted(userId, new Date().toISOString());
          const snapshot = await fetchCloudSnapshot(true);
          await hydrateIndexedDbFromCloud(snapshot);
          if (!cancelled) setPhase("ready");
          return;
        }

        if (cloudTotal > 0) {
          if (!cancelled) setPhase("conflict");
          return;
        }

        setPhase("migrating");
        await runMigrate("merge", userId, setProgress);
        await hydrateIndexedDbFromCloud();
        if (!cancelled) setPhase("ready");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Setup failed");
          setPhase("error");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, userId]);

  const title = useMemo(() => {
    if (mode === "signup") return "Create an account";
    return "Sign in";
  }, [mode]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const nextFieldErrors = validateAuthForm({
      mode,
      email,
      password,
      name,
    });
    setFieldErrors(nextFieldErrors);
    if (hasAuthFieldErrors(nextFieldErrors)) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        name: name.trim(),
        mode,
        redirect: false,
      });
      if (result?.error) {
        setError(authSubmitErrorMessage(mode, result.error));
        return;
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (phase === "ready") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-border/60 bg-card/90 p-6 shadow-xl backdrop-blur-xl">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-sm font-bold text-primary">
            G+
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight">{APP_NAME}</p>
            <p className="text-xs text-muted-foreground">
              Use on this device, or sync with an account
            </p>
          </div>
        </div>

        {phase === "loading" || status === "loading" ? (
          <StatusBlock
            icon={<LoaderCircle className="size-5 animate-spin" />}
            title="Loading…"
            description="Checking your session."
          />
        ) : null}

        {phase === "auth" ? (
          <form className="space-y-4" onSubmit={(e) => void onSubmit(e)} noValidate>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                An account keeps your garage in sync across devices. Or skip
                ahead and keep everything on this device only.
              </p>
            </div>

            {mode === "signup" ? (
              <Field
                id="auth-name"
                label="Name"
                hint="Optional — shown in your account."
                error={fieldErrors.name}
              >
                <Input
                  id="auth-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className="h-11 rounded-2xl"
                  placeholder="Alex"
                  autoComplete="name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name ? "auth-name-error" : "auth-name-hint"
                  }
                />
              </Field>
            ) : null}

            <Field
              id="auth-email"
              label="Email"
              error={fieldErrors.email}
            >
              <Input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                className="h-11 rounded-2xl"
                placeholder="you@email.com"
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "auth-email-error" : undefined
                }
              />
            </Field>

            <Field
              id="auth-password"
              label="Password"
              hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              error={fieldErrors.password}
            >
              <Input
                id="auth-password"
                type="password"
                required
                minLength={MIN_PASSWORD_LENGTH}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                className="h-11 rounded-2xl"
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password
                    ? "auth-password-error"
                    : "auth-password-hint"
                }
              />
            </Field>

            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              className="h-11 w-full rounded-2xl"
              disabled={submitting}
            >
              {submitting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Lock className="size-4" />
              )}
              {mode === "signup" ? "Create account" : "Sign in"}
            </Button>

            <button
              type="button"
              className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
              onClick={() => {
                setMode((m) => (m === "login" ? "signup" : "login"));
                setError(null);
                setFieldErrors({});
              }}
            >
              {mode === "signup"
                ? "Already have an account? Log in"
                : "Need an account? Register"}
            </button>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/60" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-wide">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-border/50 bg-muted/20 p-3">
              <p className="text-xs font-medium text-foreground">
                Prefer no account?
              </p>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Continue on this device keeps your garage in this browser only.
                You can create an account later from Settings to turn on cloud
                sync.
              </p>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full rounded-2xl"
                onClick={() => {
                  enableGuestLocal();
                  setError(null);
                  setFieldErrors({});
                  setPhase("ready");
                }}
              >
                Continue on this device
              </Button>
            </div>
          </form>
        ) : null}

        {phase === "conflict" && userId ? (
          <div className="space-y-4">
            <StatusBlock
              icon={<Sparkles className="size-5 text-primary" />}
              title="This device and your cloud both have data"
              description={`This device: ${localCount} items · Cloud: ${cloudCount} items. Choose what to keep.`}
            />
            <div className="space-y-2">
              <Button
                className="h-11 w-full rounded-2xl"
                onClick={() =>
                  void (async () => {
                    try {
                      setPhase("migrating");
                      await runMigrate("merge", userId, setProgress);
                      await hydrateIndexedDbFromCloud();
                      setPhase("ready");
                    } catch (err) {
                      setError(
                        err instanceof Error ? err.message : "Migration failed",
                      );
                      setPhase("error");
                    }
                  })()
                }
              >
                Keep both (recommended)
              </Button>
              <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
                Combines everything. Matching items are updated; nothing is
                thrown away just because it exists in both places.
              </p>
            </div>
            <div className="space-y-2">
              <Button
                variant="secondary"
                className="h-11 w-full rounded-2xl"
                onClick={() =>
                  void (async () => {
                    try {
                      setPhase("migrating");
                      await runMigrate("cloud", userId, setProgress);
                      await hydrateIndexedDbFromCloud();
                      setPhase("ready");
                    } catch (err) {
                      setError(
                        err instanceof Error ? err.message : "Migration failed",
                      );
                      setPhase("error");
                    }
                  })()
                }
              >
                Prefer cloud when both exist
              </Button>
              <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
                Keeps the cloud copy for items that already exist online. New
                items from this device are still added.
              </p>
            </div>
            <div className="space-y-2">
              <Button
                variant="outline"
                className="h-11 w-full rounded-2xl"
                onClick={() =>
                  void (async () => {
                    try {
                      setPhase("migrating");
                      await runMigrate("local", userId, setProgress);
                      await hydrateIndexedDbFromCloud();
                      setPhase("ready");
                    } catch (err) {
                      setError(
                        err instanceof Error ? err.message : "Migration failed",
                      );
                      setPhase("error");
                    }
                  })()
                }
              >
                Prefer this device when both exist
              </Button>
              <p className="px-1 text-[11px] leading-relaxed text-muted-foreground">
                Uses what’s on this device for matching items, then syncs that
                result to the cloud.
              </p>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Your device copy is not wiped. You can export a backup anytime
              from Settings.
            </p>
          </div>
        ) : null}

        {phase === "migrating" ? (
          <StatusBlock
            icon={<LoaderCircle className="size-5 animate-spin text-primary" />}
            title="Syncing your garage…"
            description={progress}
          />
        ) : null}

        {phase === "error" ? (
          <div className="space-y-4">
            <StatusBlock
              icon={<Lock className="size-5 text-destructive" />}
              title="Something went wrong"
              description={error ?? "Please try again."}
            />
            <Button
              className="h-11 w-full rounded-2xl"
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

async function runMigrate(
  strategy: "merge" | "cloud" | "local",
  userId: string,
  setProgress: (value: string) => void,
) {
  setProgress("Gathering data on this device…");
  const local = await collectLocalMigratePayload();
  setProgress("Uploading to your cloud garage…");
  const res = await fetch("/api/migrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      strategy,
      cars: local.cars,
      fuelEntries: local.fuelEntries,
      serviceRecords: local.serviceRecords,
      documents: local.documents,
      documentFiles: local.documentFiles,
      savedCalculations: local.savedCalculations,
      settings: local.settings,
    }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(
      body?.error ??
        "Couldn’t upload to the cloud. Check your connection and try again.",
    );
  }
  const result = (await res.json()) as { migratedAt: string };
  markMigrationCompleted(userId, result.migratedAt);
  setProgress("Done");
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[11px] text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[11px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function StatusBlock({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-3 rounded-2xl border border-border/50 bg-muted/30 p-4">
      <div className="mt-0.5 shrink-0 text-muted-foreground">{icon}</div>
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-tight">{title}</p>
        <p className={cn("mt-1 text-xs leading-relaxed text-muted-foreground")}>
          {description}
        </p>
      </div>
    </div>
  );
}
