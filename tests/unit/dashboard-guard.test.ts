import { createElement, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LoginPage from "@/app/(auth)/login/page";
import DashboardLayout from "@/app/(dashboard)/layout";
import NewOfferPage from "@/app/(dashboard)/offers/new/page";
import RootLayout from "@/app/layout";
import HomePage from "@/app/page";
import {
  createOfferSession,
  HoldLoadTime,
  OfferSessionProvider,
} from "@/components/offer/offer-session-provider";
import auth from "@/data/locales/en/auth.json";
import { TIMER_RUN_KEY } from "@/lib/constants";
import { startSession } from "@/lib/session";

const jar = new Map<string, string>();

// There is no DOM test runner and server rendering runs no effect. A test that
// sets this has the component's effects run as it renders.
const effects = vi.hoisted(() => ({ run: false }));
vi.mock("react", async (importOriginal) => {
  const react = await importOriginal<typeof import("react")>();
  return {
    ...react,
    useEffect: (effect: () => void, deps?: unknown[]) =>
      effects.run ? effect() : react.useEffect(effect, deps),
  };
});

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
  }),
}));

const redirect = vi.fn((href: string) => {
  throw new Error(`redirect ${href}`);
});
vi.mock("next/navigation", () => ({
  redirect: (href: string) => redirect(href),
  useRouter: () => ({ push: vi.fn() }),
}));

const SERVER_TIME = "2027-01-04T10:00:00Z";
let timer = 0n;

beforeEach(() => {
  jar.clear();
  redirect.mockClear();
  timer = 500_000_000_000n;
  vi.spyOn(process.hrtime, "bigint").mockImplementation(() => timer);
});

afterEach(() => {
  effects.run = false;
  vi.restoreAllMocks();
});

const signIn = () => startSession("example-token", SERVER_TIME, process.hrtime.bigint());

/** The first element of the given type in a tree that has not been rendered. */
function find(node: ReactNode, type: unknown): Record<string, unknown> | undefined {
  if (Array.isArray(node)) {
    return node.map((child) => find(child, type)).find(Boolean);
  }
  if (!isValidElement<Record<string, unknown>>(node)) return undefined;
  if (node.type === type) return node.props;
  return find(node.props.children as ReactNode, type);
}

describe("the offer screen", () => {
  it("TCS-066: without a session the layout redirects to login without MSG-07", async () => {
    await expect(DashboardLayout({ children: "offer form" })).rejects.toThrow("redirect /login");

    expect(redirect).toHaveBeenCalledExactlyOnceWith("/login");
  });

  it("TCS-066: with a session the layout shows its page", async () => {
    await signIn();

    const shown = await DashboardLayout({ children: "offer form" });

    expect(renderToStaticMarkup(shown)).toBe("offer form");
    expect(redirect).not.toHaveBeenCalled();
  });

  it("TCS-069: a reload hands the screen the time now", async () => {
    await signIn();
    timer += 5_000_000_000n;

    const page = await NewOfferPage();

    expect(find(page, HoldLoadTime)).toEqual({ serverTime: "2027-01-04T10:00:05.000Z" });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("TCS-069: the open page holds the time its load handed over", () => {
    const session = createOfferSession();
    effects.run = true;

    renderToStaticMarkup(
      createElement(
        OfferSessionProvider,
        { session },
        createElement(HoldLoadTime, { serverTime: SERVER_TIME }),
      ),
    );

    expect(session.heldTime()?.serverTime).toBe(SERVER_TIME);
  });

  it("TCS-069: after a console server restart goes to login without MSG-07", async () => {
    await signIn();
    // A restart is a new process: nothing held on globalThis survives it.
    delete (globalThis as Record<symbol, unknown>)[Symbol.for(TIMER_RUN_KEY)];

    await expect(NewOfferPage()).rejects.toThrow("redirect /login");

    expect(redirect).toHaveBeenCalledExactlyOnceWith("/login");
  });

  it("TCS-066: the page itself also refuses a visit without a session", async () => {
    await expect(NewOfferPage()).rejects.toThrow("redirect /login");
  });

  it("TCS-066: the root address leads to the guarded offer screen", () => {
    expect(() => HomePage()).toThrow("redirect /offers/new");
  });
});

describe("the login screen", () => {
  it.each([
    ["with", true],
    ["without", false],
  ])("TCS-067: shows its form %s a session, without MSG-07", async (_, withSession) => {
    if (withSession) await signIn();

    const html = renderToStaticMarkup(
      createElement(OfferSessionProvider, null, createElement(LoginPage)),
    );

    expect(html).toContain('type="password"');
    expect(html).toContain('type="submit"');
    expect(html).not.toContain(auth.errors.cannotRecord);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("TCS-067: the root layout holds the open page above every screen", () => {
    const tree = RootLayout({ children: "screen" });

    expect(find(tree, OfferSessionProvider)).toEqual({ children: "screen" });
  });
});
