"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { useOfferSession, type OfferSession } from "@/components/offer/offer-session-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/lib/i18n";
import { readServerTime } from "@/lib/server-time";

interface Credentials {
  username: string;
  password: string;
}

/** Sends the entry and, on success, goes to the offer screen. */
async function signIn(
  credentials: Credentials,
  session: OfferSession,
  router: { push: (href: string) => void },
): Promise<boolean> {
  let response: Response;
  try {
    response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(credentials),
    });
  } catch {
    return false;
  }

  const time = readServerTime(response);
  if (time) session.holdTime(time);
  if (response.status !== 200) return false;

  session.signedIn();
  router.push("/offers/new");
  return true;
}

/**
 * One submit of the login screen. `showRefused` puts MSG-07 away as it starts and
 * shows it for every sign-in that does not succeed. Plain `fetch`: there is no
 * session yet.
 */
export async function submitSignIn(
  credentials: Credentials,
  session: OfferSession,
  router: { push: (href: string) => void },
  showRefused: (refused: boolean) => void,
): Promise<boolean> {
  showRefused(false);
  const signedIn = await signIn(credentials, session, router);
  if (!signedIn) showRefused(true);
  return signedIn;
}

export function LoginForm() {
  const { t } = useTranslation("auth");
  const session = useOfferSession();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [refused, setRefused] = useState(session.signInRefused);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitSignIn({ username, password }, session, router, setRefused);
  }

  // method="post": a submit before the scripts run must not put the password in the URL.
  return (
    <form method="post" onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor="username">{t("login.username")}</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="password">{t("login.password")}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {refused ? (
        <p role="alert" className="text-sm text-destructive">
          {t("errors.cannotRecord")}
        </p>
      ) : null}
      <Button type="submit">{t("login.submit")}</Button>
    </form>
  );
}
