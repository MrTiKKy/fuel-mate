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
          setProgress("Syncing from Neon…");
          const snapshot = await fetchCloudSnapshot(true);
          await hydrateIndexedDbFromCloud(snapshot);
          if (!cancelled) setPhase("ready");
          return;
        }

        setProgress("Checking local data…");
        const local = await collectLocalMigratePayload();
        if (cancelled) return;

        const cloudRes = await fetch("/api/migrate");
        if (!cloudRes.ok) {
          throw new Error("Could not read cloud summary");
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
    setSubmitting(true);
    setError(null);
    try {
      const result = await signIn("credentials", {
        email,
        password,
        name,
        mode,
        redirect: false,
      });
      if (result?.error) {
        setError(
          mode === "signup"
            ? "Could not create the account. Email already in use?"
            : "Incorrect email or password.",
        );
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
              Cloud sync optional · IndexedDB on device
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
          <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                An account syncs data to Neon. You can also continue on this
                device only, without an account.
              </p>
            </div>

            {mode === "signup" ? (
              <Field id="auth-name" label="Name">
                <Input
                  id="auth-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 rounded-2xl"
                  placeholder="Alex"
                />
              </Field>
            ) : null}

            <Field id="auth-email" label="Email">
              <Input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-2xl"
                placeholder="you@email.com"
                autoComplete="email"
              />
            </Field>

            <Field id="auth-password" label="Password">
              <Input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-2xl"
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
              />
              <p className="text-[11px] text-muted-foreground">
                At least 6 characters.
              </p>
            </Field>

            {error ? (
              <p className="text-sm text-destructive">{error}</p>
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
              }}
            >
              {mode === "signup"
                ? "Already have an account? Sign in"
                : "Need an account? Sign up"}
            </button>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border/60" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-wide">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="h-11 w-full rounded-2xl"
              onClick={() => {
                enableGuestLocal();
                setError(null);
                setPhase("ready");
              }}
            >
              Continue on this device
            </Button>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Data stays in IndexedDB in this browser. You can create an account
              later from Settings for cloud sync.
            </p>
          </form>
        ) : null}

        {phase === "conflict" && userId ? (
          <div className="space-y-4">
            <StatusBlock
              icon={<Sparkles className="size-5 text-primary" />}
              title="Data on this device and in the cloud"
              description={`Local: ${localCount} · Cloud: ${cloudCount}. Choose how to combine them.`}
            />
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
              Merge (keep both)
            </Button>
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
              Prefer cloud (keep existing cloud rows)
            </Button>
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
              Prefer local (update matching rows)
            </Button>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              IndexedDB is not wiped. On the same id, cloud strategy skips
              existing rows; local/merge updates your rows.
            </p>
          </div>
        ) : null}

        {phase === "migrating" ? (
          <StatusBlock
            icon={<LoaderCircle className="size-5 animate-spin text-primary" />}
            title="Migrating to Neon…"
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
  setProgress("Collecting IndexedDB…");
  const local = await collectLocalMigratePayload();
  setProgress("Uploading to Neon…");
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
    throw new Error(body?.error ?? "Migration request failed");
  }
  const result = (await res.json()) as { migratedAt: string };
  markMigrationCompleted(userId, result.migratedAt);
  setProgress("Done");
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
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
