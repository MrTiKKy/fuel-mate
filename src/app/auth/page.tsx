"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { APP_NAME } from "@/lib/constants/navigation";

/** NextAuth sign-in page — AuthGate on `/` already handles login UI. */
export default function AuthPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-card/90 p-6 text-center shadow-xl backdrop-blur-xl">
        <div className="mb-4 flex justify-center">
          <LoaderCircle
            className="size-5 animate-spin text-primary"
            aria-hidden
          />
        </div>
        <p className="text-sm font-semibold tracking-tight">{APP_NAME}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Opening sign-in…
        </p>
      </div>
    </div>
  );
}
