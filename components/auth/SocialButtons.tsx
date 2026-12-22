"use client";

import { useState } from "react";

import { GithubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/Spinner";
import { track } from "@/lib/analytics/track";
import { authClient } from "@/lib/auth/client";
import { authErrorMessage, thrownAuthError } from "@/lib/auth/errors";
import { useT } from "@/lib/i18n";

const GoogleMark = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
    />
  </svg>
);

export const SocialButtons = ({ callbackURL }: { callbackURL: string }) => {
  const t = useT();
  const [loading, setLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const go = async (provider: "google" | "github") => {
    setError(null);
    setLoading(provider);
    track("social_auth_started", { provider });
    try {
      // On success the client navigates to the provider, so the spinner stays.
      const res = await authClient.signIn.social({ provider, callbackURL });
      if (res.error) {
        setLoading(null);
        setError(authErrorMessage(t, res.error));
      }
    } catch (err) {
      setLoading(null);
      setError(thrownAuthError(t, err));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        variant="secondary"
        disabled={loading !== null}
        onClick={() => go("google")}
        size="lg"
        className="w-full"
      >
        {loading === "google" ? <Spinner size="sm" /> : <GoogleMark />}
        {t("auth.continueGoogle")}
      </Button>
      <Button
        type="button"
        variant="secondary"
        disabled={loading !== null}
        onClick={() => go("github")}
        size="lg"
        className="w-full"
      >
        {loading === "github" ? (
          <Spinner size="sm" />
        ) : (
          <GithubIcon size={18} />
        )}
        {t("auth.continueGithub")}
      </Button>
      {error && (
        <p role="alert" className="text-center text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
};
