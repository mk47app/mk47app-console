"use client";

/**
 * What the open page holds. It sits in the root layout, so it outlives a move
 * between the offer and login screens. A reload or closing the page loses it.
 */
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { authFetch } from "@/lib/auth-fetch";
import type { HeldTime } from "@/lib/server-time";

export interface OfferSession {
  heldTime: () => HeldTime | undefined;
  /** Takes the time of a reply: the newest one is held. */
  holdTime: (time: HeldTime) => void;
  /** Takes the time a page load worked out, only when none is held. */
  holdLoadTime: (serverTime: string) => void;
  /** Whether a refused token sent the person to login, which then shows MSG-07. */
  signInRefused: () => boolean;
  requireSignIn: () => void;
  signedIn: () => void;
}

export function createOfferSession(): OfferSession {
  let held: HeldTime | undefined;
  let refused = false;
  return {
    heldTime: () => held,
    holdTime: (time) => {
      held = time;
    },
    holdLoadTime: (serverTime) => {
      held ??= { serverTime, receivedAt: performance.now() };
    },
    signInRefused: () => refused,
    requireSignIn: () => {
      refused = true;
    },
    signedIn: () => {
      refused = false;
    },
  };
}

const OfferSessionContext = createContext<OfferSession | undefined>(undefined);

export function OfferSessionProvider({
  children,
  session,
}: Readonly<{ children?: React.ReactNode; session?: OfferSession }>) {
  const [value] = useState(() => session ?? createOfferSession());
  return <OfferSessionContext.Provider value={value}>{children}</OfferSessionContext.Provider>;
}

export function useOfferSession(): OfferSession {
  const session = useContext(OfferSessionContext);
  if (!session) throw new Error("OfferSessionProvider is missing");
  return session;
}

/** `authFetch` tied to the open page: a 401 moves to login without reloading. */
export function useAuthFetch() {
  const session = useOfferSession();
  const router = useRouter();
  return useCallback(
    (input: `/${string}`, init?: RequestInit) =>
      authFetch(input, init, {
        onServerTime: session.holdTime,
        onUnauthorized: () => {
          session.requireSignIn();
          router.push("/login");
        },
      }),
    [session, router],
  );
}

/** Hands the open page the time its load worked out on the server. */
export function HoldLoadTime({ serverTime }: Readonly<{ serverTime: string }>) {
  const session = useOfferSession();
  useEffect(() => session.holdLoadTime(serverTime), [session, serverTime]);
  return null;
}
