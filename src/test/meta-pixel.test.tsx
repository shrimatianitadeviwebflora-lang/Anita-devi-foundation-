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
describe("Consent-aware Meta browser tracking", () => {
  beforeEach(async () => {
    vi.resetModules();
    history.replaceState(null, "", "/");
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
  it("loads one script after explicit opt-in, never before or on decline", async () => {
    const { MetaPixelConsent } = await import("@/components/site/MetaPixelConsent");
    const { I18nProvider } = await import("@/lib/i18n");
    render(
      <I18nProvider>
        <MetaPixelConsent />
      </I18nProvider>,
    );
    pixel.trackMetaDonate(result);
    expect(window.fbq).toBeUndefined();
    fireEvent.click(screen.getByRole("button", { name: "Ad measurement settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(window.fbq).toBeUndefined();
    expect(requests).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Ad measurement settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Allow ad measurement" }));
    pixel.syncMetaPixel();
    pixel.trackMetaPage("/");
    expect(window.fbq?.queue).toEqual([
      ["consent", "grant"],
      ["set", "autoConfig", false, id],
      ["init", id],
      ["trackSingle", id, "PageView", {}, { eventID: expect.any(String) }],
    ]);
    expect(document.querySelectorAll('script[src*="connect.facebook.net"]')).toHaveLength(1);
  });
  it("pairs page IDs, strips query/hash, tracks navigation once and returning visits distinctly", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    const first = eventCalls("PageView")[0]![4];
    history.replaceState(null, "", "/food-donation?utm_source=facebook#food");
    pixel.trackMetaPage("/food-donation");
    pixel.trackMetaPage("/food-donation");
    expect(eventCalls("PageView")).toHaveLength(2);
    expect(eventCalls("ViewContent")).toHaveLength(1);
    const pageRequests = requests.filter((r) => r.path.endsWith("events"));
    for (const req of pageRequests) {
      const call = eventCalls(req.body["eventName"] as string).find(
        (c) => c[4].eventID === req.body["eventId"],
      );
      expect(call).toBeDefined();
      expect(req.body["sourceUrl"]).not.toMatch(/[?#]/);
    }
    pixel.trackMetaPage("/unknown");
    pixel.trackMetaPage("/food-donation");
    expect(eventCalls("PageView")).toHaveLength(3);
    expect(eventCalls("PageView")[2]![4]).not.toEqual(first);
    expect(JSON.stringify(requests)).not.toContain("private");
  });
  it("keeps private query values out of Pixel URLs and server payloads", () => {
    window.fbq = vi.fn<(...args: unknown[]) => void>();
    pixel.saveMetaConsent("granted");
    history.replaceState(null, "", "/food-donation?pan=ABCDE1234F&email=private%40example.org");
    pixel.trackMetaPage("/food-donation");
    expect(eventCalls("ViewContent")).toHaveLength(0);
    const last = requests.at(-1)!;
    expect(last.body["sourceUrl"]).toBe(location.origin + "/food-donation");
    expect(JSON.stringify(requests)).not.toContain("ABCDE1234F");
    expect(JSON.stringify(requests)).not.toContain("private");
  });
  it("does not silently reuse old Pixel-only consent for contact matching", () => {
    localStorage.setItem("adf.meta.consent.v1", "granted");
    pixel.syncMetaPixel();
    expect(window.fbq).toBeUndefined();
    expect(pixel.getMetaContext()).toBeUndefined();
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
    pixel.saveMetaConsent("granted");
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
      path: "/food-donation",
      component: () => <p>Food</p>,
    });
    const router = createRouter({
      routeTree: root.addChildren([home, food]),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    const view = render(<RouterProvider router={router} />);
    await screen.findByText("Home");
    expect(eventCalls("PageView")).toHaveLength(1);
    view.rerender(<RouterProvider router={router} />);
    history.replaceState(null, "", "/food-donation");
    await act(async () => {
      await router.navigate({ to: "/food-donation" });
    });
    await waitFor(() => expect(eventCalls("PageView")).toHaveLength(2));
    expect(eventCalls("ViewContent")).toHaveLength(1);
    await act(async () => {
      await router.navigate({ to: "/food-donation", search: { lang: "hi" } as never });
    });
    expect(eventCalls("PageView")).toHaveLength(2);
  });
});
