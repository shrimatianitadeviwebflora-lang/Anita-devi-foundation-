import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { PaymentResult } from "@/lib/payment";
import { act, waitFor } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";

const id = "2202790307779055";
const result: PaymentResult = {
  status: "captured",
  reference: "ADF-sensitive321",
  amount: 50125,
  cause: "food",
  receipt: {
    number: "ADF-sensitive321",
    name: "Asha Devi",
    date: "2026-12-22T00:00:00.000Z",
    paymentId: "pay_sensitive123",
    test: false,
    taxRequested: true,
  },
};
let pixel: typeof import("@/components/donation/meta-pixel");
const eventCalls = (name: string) =>
  (window.fbq as ReturnType<typeof vi.fn>).mock.calls.filter((args) => args[2] === name);
let requests: { path: string; body: Record<string, unknown> }[];
describe("Donation-only automatic Meta tracking with opt-out", () => {
  beforeEach(async () => {
    vi.resetModules();
    history.replaceState(null, "", "/donate");
    requests = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (path: string, init: RequestInit) => {
        requests.push({ path, body: JSON.parse(init.body as string) });
        return Response.json({ queued: true });
      }),
    );
    pixel = await import("@/components/donation/meta-pixel");
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
    document.querySelector('script[src*="connect.facebook.net"]')?.remove();
    delete window.fbq;
    delete window._fbq;
    delete window.__adfMeta;
    delete window.__adfMetaPagePath;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it("starts on /donate without an Allow click and retains a working opt-out", async () => {
    const { MetaPixelConsent } = await import("@/components/site/MetaPixelConsent");
    const { I18nProvider } = await import("@/lib/i18n");
    render(
      <I18nProvider>
        <MetaPixelConsent />
      </I18nProvider>,
    );
    expect(localStorage.getItem(pixel.metaConsentKey)).toBeNull();
    pixel.trackMetaPage("/donate");
    pixel.trackMetaPage("/donate");
    expect(window.fbq?.queue?.filter((c) => c[2] === "PageView")).toHaveLength(1);
    expect(window.fbq?.queue?.filter((c) => c[2] === "ViewContent")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: /Allow/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ad measurement settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Turn off ad measurement" }));
    const before = requests.filter((r) => r.path.endsWith("events")).length;
    pixel.trackMetaPage("/donate");
    pixel.trackMetaDonate(result);
    expect(pixel.getMetaContext()).toBeUndefined();
    expect(requests.filter((r) => r.path.endsWith("events"))).toHaveLength(before);
    fireEvent.click(screen.getByRole("button", { name: "Ad measurement settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Turn on ad measurement" }));
    pixel.syncMetaPixel();
    pixel.trackMetaPage("/donate");
    expect(window.fbq?.queue?.filter((c) => c[0] === "init")).toEqual([["init", id]]);
    expect(window.fbq?.queue?.filter((c) => c[2] === "PageView")).toHaveLength(2);
    expect(document.querySelectorAll('script[src*="connect.facebook.net"]')).toHaveLength(1);
  });
  it("never installs Pixel or sends a context on other pages, even for a saved opt-in", () => {
    for (const path of [
      "/",
      "/about",
      "/food-donation",
      "/donation-confirmation",
      "/donate-extra",
    ]) {
      history.replaceState(null, "", path);
      pixel.saveMetaConsent("granted");
      pixel.trackMetaPage(path);
      expect(pixel.getMetaContext()).toBeUndefined();
      expect(window.fbq).toBeUndefined();
    }
    expect(requests).toEqual([]);
  });
  it("honors a saved decline on a fresh donation visit", () => {
    localStorage.setItem(pixel.metaConsentKey, "denied");
    pixel.trackMetaPage("/donate");
    pixel.trackMetaDonate(result);
    expect(window.fbq).toBeUndefined();
    expect(requests).toEqual([]);
  });
  it("does not override an opt-out when browser preference storage cannot be read", () => {
    const descriptor = Object.getOwnPropertyDescriptor(window, "localStorage")!;
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw Error("blocked storage");
      },
    });
    try {
      pixel.trackMetaPage("/donate");
      expect(window.fbq).toBeUndefined();
      expect(pixel.getMetaContext()).toBeUndefined();
      expect(requests).toEqual([]);
    } finally {
      Object.defineProperty(window, "localStorage", descriptor);
    }
  });
  it("does not send a verified browser donation after opt-out while its cross-tab lock is pending", async () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    let release!: () => void;
    const wait = new Promise<void>((resolve) => {
      release = resolve;
    });
    Object.defineProperty(navigator, "locks", {
      configurable: true,
      value: {
        request: vi.fn(async (_name, _options, send) => {
          await wait;
          send();
        }),
      },
    });
    try {
      pixel.trackMetaPage("/donate");
      const delivery = pixel.trackMetaDonate(result);
      pixel.saveMetaConsent("denied");
      release();
      await delivery;
      expect(eventCalls("Donate")).toHaveLength(0);
      expect(eventCalls("Purchase")).toHaveLength(0);
    } finally {
      Reflect.deleteProperty(navigator, "locks");
    }
  });
  it("starts on the trailing-slash URL and revokes Pixel when leaving the donation page", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    history.replaceState(null, "", "/donate/");
    pixel.trackMetaPage("/donate/");
    expect(eventCalls("PageView")).toHaveLength(1);
    expect(pixel.getMetaContext()?.sourceUrl).toBe(location.origin + "/donate/");
    history.replaceState(null, "", "/about");
    pixel.trackMetaPage("/about");
    expect(window.fbq).toHaveBeenCalledWith("consent", "revoke");
    expect(pixel.getMetaContext()).toBeUndefined();
    pixel.trackMetaDonate(result);
    expect(eventCalls("Donate")).toHaveLength(0);
    expect(eventCalls("Purchase")).toHaveLength(0);
    history.replaceState(null, "", "/donate");
    pixel.trackMetaPage("/donate");
    expect(eventCalls("PageView")).toHaveLength(2);
  });
  it("pairs page IDs, strips query/hash, tracks navigation once and returning visits distinctly", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.trackMetaPage("/donate");
    const first = eventCalls("PageView")[0]![4];
    history.replaceState(null, "", "/about");
    pixel.trackMetaPage("/about");
    expect(eventCalls("PageView")).toHaveLength(1);
    history.replaceState(null, "", "/donate?utm_source=facebook#food");
    pixel.trackMetaPage("/donate");
    pixel.trackMetaPage("/donate");
    expect(eventCalls("PageView")).toHaveLength(2);
    expect(eventCalls("ViewContent")).toHaveLength(2);
    const pageRequests = requests.filter((r) => r.path.endsWith("events"));
    for (const req of pageRequests) {
      const call = eventCalls(req.body["eventName"] as string).find(
        (c) => c[4].eventID === req.body["eventId"],
      );
      expect(call).toBeDefined();
      expect(req.body["sourceUrl"]).not.toMatch(/[?#]/);
    }
    pixel.trackMetaPage("/unknown");
    pixel.trackMetaPage("/donate");
    expect(eventCalls("PageView")).toHaveLength(3);
    expect(eventCalls("PageView")[2]![4]).not.toEqual(first);
    expect(JSON.stringify(requests)).not.toContain("private");
  });
  it("keeps private query values out of Pixel URLs and server payloads", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    history.replaceState(null, "", "/about");
    pixel.trackMetaPage("/about");
    history.replaceState(null, "", "/donate?pan=ABCDE1234F&email=private%40example.org");
    pixel.trackMetaPage("/donate");
    expect(eventCalls("ViewContent")).toHaveLength(1);
    const last = requests.at(-1)!;
    expect(last.body["sourceUrl"]).toBe(location.origin + "/donate");
    expect(JSON.stringify(requests)).not.toContain("ABCDE1234F");
    expect(JSON.stringify(requests)).not.toContain("private");
  });
  it("also respects a legacy decline", () => {
    localStorage.setItem("adf.meta.consent.v1", "denied");
    pixel.syncMetaPixel();
    expect(window.fbq).toBeUndefined();
    expect(pixel.getMetaContext()).toBeUndefined();
    localStorage.removeItem("adf.meta.consent.v1");
  });
  it("can queue a sanitized server page on a private URL without installing the Pixel", () => {
    history.replaceState(null, "", "/donate?pan=ABCDE1234F");
    pixel.saveMetaConsent("granted");
    expect(window.fbq).toBeUndefined();
    expect(
      requests.some(
        (r) =>
          r.body["eventName"] === "PageView" && r.body["sourceUrl"] === location.origin + "/donate",
      ),
    ).toBe(true);
  });
  it("cookie restrictions do not interrupt checkout context or consent withdrawal", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    Object.defineProperty(document, "cookie", {
      configurable: true,
      get() {
        throw Error("cookie access denied");
      },
      set() {
        throw Error("cookie access denied");
      },
    });
    try {
      expect(pixel.getMetaContext()).toMatchObject({ consentId: expect.any(String) });
      expect(() => pixel.saveMetaConsent("denied")).not.toThrow();
      expect(pixel.getMetaContext()).toBeUndefined();
    } finally {
      Reflect.deleteProperty(document, "cookie");
    }
  });
  it("initializes once across module reloads, deduplicates verified Donate callbacks and refresh", async () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    pixel.trackMetaDonate(result);
    pixel.trackMetaDonate(result);
    vi.resetModules();
    const reloaded = await import("@/components/donation/meta-pixel");
    reloaded.trackMetaDonate(result);
    expect(eventCalls("Donate")).toEqual([
      [
        "trackSingle",
        id,
        "Donate",
        { value: 501.25, currency: "INR" },
        { eventID: "donate:pay_sensitive123" },
      ],
    ]);
    expect(
      (window.fbq as ReturnType<typeof vi.fn>).mock.calls.filter((args) => args[0] === "init"),
    ).toHaveLength(1);
    // Simulate a fresh JS runtime with the persistent browser marker retained.
    delete window.__adfMeta;
    reloaded.trackMetaDonate(result);
    expect(eventCalls("Donate")).toHaveLength(1);
    expect(JSON.stringify(eventCalls("Donate"))).not.toContain("food");
    expect(JSON.stringify(eventCalls("Donate"))).not.toContain("Asha");
    expect(eventCalls("Purchase")).toEqual([
      [
        "trackSingle",
        id,
        "Purchase",
        { value: 501.25, currency: "INR" },
        { eventID: "pay_sensitive123" },
      ],
    ]);
  });
  it("reports 1000 paise as INR 10 only for a matching live payment", async () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    const paid = { ...result, amount: 1000 };
    await pixel.trackMetaDonate({
      ...paid,
      meta: {
        eventName: "Donate",
        eventId: "donate:pay_different",
        eventTime: 1,
        value: 10,
        test: false,
      },
    });
    expect(eventCalls("Purchase")).toHaveLength(0);
    await pixel.trackMetaDonate(paid);
    await pixel.trackMetaDonate(paid);
    expect(eventCalls("Purchase")).toEqual([
      [
        "trackSingle",
        id,
        "Purchase",
        { value: 10, currency: "INR" },
        { eventID: "pay_sensitive123" },
      ],
    ]);
  });
  it("rejects non-captured, mismatched, test and invalid-value donations", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    for (const status of ["pending", "authorized", "failed", "cancelled"] as const)
      pixel.trackMetaDonate({ ...result, status });
    pixel.trackMetaDonate({ ...result, reference: "mismatch" });
    pixel.trackMetaDonate({ ...result, receipt: { ...result.receipt!, test: true } });
    pixel.trackMetaDonate({ ...result, amount: 0 });
    expect(eventCalls("Donate")).toEqual([]);
    expect(eventCalls("Purchase")).toEqual([]);
  });
  it("only emits checkout with backend metadata and does not invent AddPaymentInfo", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    const created: PaymentResult = {
      ...result,
      status: "created",
      meta: {
        eventName: "InitiateCheckout",
        eventId: "checkout:fixture",
        eventTime: 1,
        value: 501.25,
        test: false,
      },
    };
    pixel.trackMetaCheckout({ ...created, meta: undefined } as unknown as PaymentResult);
    pixel.trackMetaCheckout(created);
    pixel.trackMetaCheckout(created);
    expect(eventCalls("InitiateCheckout")).toHaveLength(1);
    expect(eventCalls("AddPaymentInfo")).toEqual([]);
  });
  it("withdraws consent, clears matching cookies, notifies server and stops subsequent events", async () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    document.cookie = "_fbp=fb.1.1700000000000.123; path=/";
    document.cookie = "_fbc=fb.1.1700000000000.realClick; path=/";
    expect(pixel.getMetaContext()?.fbc).toContain("realClick");
    const consent = pixel.getMetaContext()!.consentId;
    pixel.saveMetaConsent("denied");
    pixel.trackMetaDonate(result);
    pixel.trackMetaPage("/about");
    expect(eventCalls("Donate")).toHaveLength(0);
    expect(eventCalls("Purchase")).toHaveLength(0);
    expect(pixel.getMetaContext()).toBeUndefined();
    expect(document.cookie).not.toMatch(/_fb[pc]=/);
    expect(
      requests.some((r) => r.path.endsWith("consent") && r.body["consentId"] === consent),
    ).toBe(true);
    await Promise.resolve();
    pixel.saveMetaConsent("granted");
    expect(pixel.getMetaContext()!.consentId).not.toBe(consent);
  });
  it("does not manufacture click cookies and survives blocked scripts and storage", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    expect(pixel.getMetaContext()?.fbc).toBeUndefined();
    (window.fbq as ReturnType<typeof vi.fn>).mockImplementation(() => {
      throw Error("blocked");
    });
    expect(() => pixel.trackMetaDonate(result)).not.toThrow();
    expect(() => pixel.saveMetaConsent("denied")).not.toThrow();
  });
  it("tracks completed TanStack navigation without duplicates from rerenders or search changes", async () => {
    const { MetaTracking } = await import("@/components/site/MetaTracking");
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    history.replaceState(null, "", "/");
    const root = createRootRoute({
      component: () => (
        <>
          <MetaTracking />
          <Outlet />
        </>
      ),
    });
    const home = createRoute({
      getParentRoute: () => root,
      path: "/",
      component: () => <p>Home</p>,
    });
    const food = createRoute({
      getParentRoute: () => root,
      path: "/donate",
      component: () => <p>Food</p>,
    });
    const router = createRouter({
      routeTree: root.addChildren([home, food]),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    const view = render(<RouterProvider router={router} />);
    await screen.findByText("Home");
    expect(eventCalls("PageView")).toHaveLength(0);
    view.rerender(<RouterProvider router={router} />);
    history.replaceState(null, "", "/donate");
    await act(async () => {
      await router.navigate({ to: "/donate" });
    });
    await waitFor(() => expect(eventCalls("PageView")).toHaveLength(1));
    expect(eventCalls("ViewContent")).toHaveLength(1);
    await act(async () => {
      await router.navigate({ to: "/donate", search: { lang: "hi" } as never });
    });
    expect(eventCalls("PageView")).toHaveLength(1);
  });
});
