"use client";

/**
 * What the open page holds. It sits in the root layout, so it outlives a move
 * between the offer and login screens. A reload or closing the page loses it.
 */
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

import { authFetch } from "@/lib/auth-fetch";
import { createOfferStore, type OfferState, type OfferStore } from "@/lib/offer-state";
import { recordOffer } from "@/lib/record-offer";
import type { HeldTime } from "@/lib/server-time";

export interface OfferSession {
  offer: OfferStore;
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
    offer: createOfferStore(),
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

/** A refused token moves to login without reloading; that screen then shows MSG-07. */
function useSignInAgain() {
  const session = useOfferSession();
  const router = useRouter();
  return useCallback(() => {
    session.requireSignIn();
    router.push("/login");
  }, [session, router]);
}

/** `authFetch` tied to the open page: a 401 moves to login without reloading. */
export function useAuthFetch() {
  const session = useOfferSession();
  const signInAgain = useSignInAgain();
  return useCallback(
    (input: `/${string}`, init?: RequestInit) =>
      authFetch(input, init, {
        onServerTime: session.holdTime,
        onUnauthorized: signInAgain,
      }),
    [session, signInAgain],
  );
}

/** The offer held by the open page, for a screen to show. Edit it through `offer`. */
export function useOfferState(): OfferState {
  const { offer } = useOfferSession();
  return useSyncExternalStore(offer.subscribe, offer.getState, offer.getState);
}

/** The operator's ask to record what the open page holds. */
export function useRecordOffer(): () => Promise<void> {
  const session = useOfferSession();
  const router = useRouter();
  const signInAgain = useSignInAgain();
  return useCallback(
    () =>
      recordOffer({
        offer: session.offer,
        heldTime: session.heldTime,
        holdTime: session.holdTime,
        onUnauthorized: signInAgain,
        onNoTime: () => router.push("/login"),
      }),
    [session, router, signInAgain],
  );
}

/** Hands the open page the time its load worked out on the server. */
export function HoldLoadTime({ serverTime }: Readonly<{ serverTime: string }>) {
  const session = useOfferSession();
  useEffect(() => session.holdLoadTime(serverTime), [session, serverTime]);
  return null;
}
