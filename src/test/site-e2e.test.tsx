import { DonationProvider } from "@/components/donation/DonationProvider";
import { META_PIXEL_ID, metaConsentKey } from "@/components/donation/meta-pixel";
import { receiptSessionKey, sessionKey } from "@/components/donation/checkout";
import type { PaymentResult } from "@/lib/payment";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  useRouterState,
} from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Footer } from "@/components/site/Footer";
import { FloatingDonateCta } from "@/components/site/FloatingDonateCta";
import { Header } from "@/components/site/Header";
import { AnimatedMarquee } from "@/components/site/Marquee";
import { I18nProvider } from "@/lib/i18n";
import { DONATION_PRESETS, formatINR } from "@/lib/donation-rules";
import { Route as IndexRoute } from "@/routes/index";
import { Route as AboutRoute } from "@/routes/about";
import { Route as WhatWeDoRoute } from "@/routes/what-we-do";
import { Route as FoodDonationRoute } from "@/routes/food-donation";
import { Route as CowDonationRoute } from "@/routes/cow-donation";
import { Route as WomenEmpowermentRoute } from "@/routes/women-empowerment";
import { Route as NatureCareRoute } from "@/routes/nature-care";
import { Route as Certificate80gRoute } from "@/routes/80g-certificate";
import { Route as DonationRoute } from "@/routes/donation";
import { Route as DonationConfirmationRoute } from "@/routes/donation-confirmation";
import { Route as DonorDashboardRoute } from "@/routes/donor-dashboard";
import { Route as BlogRoute } from "@/routes/blog";
import { Route as CategoryBlogRoute } from "@/routes/category/blog";
import { Route as InvolvedRoute } from "@/routes/get-involved";
import { Route as GalleryRoute } from "@/routes/gallery";
import { Route as TransparencyRoute } from "@/routes/transparency";
import { Route as ContactRoute } from "@/routes/contact";
import { Route as DonateRoute } from "@/routes/donate";
import { Route as PrivacyRoute } from "@/routes/privacy-policy-2";
import { Route as RefundRoute } from "@/routes/refund-cancellation";

afterEach(() => {
  cleanup();
  try {
    sessionStorage.clear();
  } catch {
    /* ignore */
  }
  try {
    window.localStorage?.removeItem?.("adf_locale");
    window.localStorage?.removeItem?.(metaConsentKey);
  } catch {
    /* ignore in environments without storage file */
  }
  document.cookie = "adf_locale=; path=/; max-age=0";
  document.documentElement.lang = "en";
  delete window.fbq;
  Reflect.deleteProperty(navigator, "locks");
  vi.unstubAllGlobals();
});

function buildTestRouter(initialPath: string) {
  const queryClient = new QueryClient();
  function TestRootComponent() {
    const path = useRouterState({ select: (s) => s.location.pathname });
    return (
      <I18nProvider>
        <QueryClientProvider client={queryClient}>
          <DonationProvider>
            <Header />
            <main>
              <Outlet />
            </main>
            {path !== "/" && <AnimatedMarquee />}
            <Footer />
            <FloatingDonateCta />
          </DonationProvider>
        </QueryClientProvider>
      </I18nProvider>
    );
  }
  const root = createRootRouteWithContext<{ queryClient: QueryClient }>()({
    component: TestRootComponent,
  });

  const children = [
    createRoute({
      getParentRoute: () => root,
      path: "/",
      component: IndexRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/about",
      component: AboutRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/what-we-do",
      component: WhatWeDoRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/food-donation",
      component: FoodDonationRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/cow-donation",
      component: CowDonationRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/women-empowerment",
      component: WomenEmpowermentRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/nature-care",
      component: NatureCareRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/80g-certificate",
      component: Certificate80gRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/donation",
      component: DonationRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/donation-confirmation",
      component: DonationConfirmationRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/donor-dashboard",
      component: DonorDashboardRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/blog",
      component: BlogRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/category/blog",
      component: CategoryBlogRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/gallery",
      component: GalleryRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/transparency",
      component: TransparencyRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/get-involved",
      component: InvolvedRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/contact",
      validateSearch: ContactRoute.options.validateSearch!,
      component: ContactRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/donate",
      validateSearch: DonateRoute.options.validateSearch!,
      component: DonateRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/privacy-policy-2",
      component: PrivacyRoute.options.component!,
    }),
    createRoute({
      getParentRoute: () => root,
      path: "/refund-cancellation",
      component: RefundRoute.options.component!,
    }),
  ];

  const routeTree = root.addChildren(children);
  const history = createMemoryHistory({ initialEntries: [initialPath] });
  const router = createRouter({ routeTree, history, context: { queryClient } });
  return { router, queryClient };
}

async function renderAt(initialPath: string) {
  cleanup();
  history.replaceState(null, "", initialPath);
  const { router } = buildTestRouter(initialPath);
  await router.load();
  const view = render(<RouterProvider router={router} />);
  return { router, ...view };
}

function appealDonateButton() {
  return document.querySelector<HTMLButtonElement>(
    '#donation-form button[aria-haspopup="dialog"]',
  )!;
}

const checkoutResult = {
  amount: 50100,
  reference: "ADF-site-checkout",
  cause: "food",
  orderId: "order_fixture123",
  key: "rzp_live_fixture",
} as const;

function stubDonationCheckout() {
  const open = vi.fn();
  const on = vi.fn();
  const options: ConstructorParameters<NonNullable<Window["Razorpay"]>>[0][] = [];
  vi.stubGlobal(
    "Razorpay",
    class {
      constructor(config: (typeof options)[number]) {
        options.push(config);
      }
      open = open;
      on = on;
      close() {}
    },
  );
  return { open, on, options };
}

async function submitDonationDetails() {
  await screen.findByRole("heading", { name: /Support our Mission/i });
  fireEvent.click(appealDonateButton());
  const form = within(await screen.findByRole("dialog"));
  fireEvent.change(form.getByLabelText(/Full name/), { target: { value: "Asha Devi" } });
  fireEvent.change(form.getByLabelText(/Email address/), { target: { value: "asha@example.org" } });
  fireEvent.change(form.getByLabelText(/Mobile number/), { target: { value: "9876543210" } });
  fireEvent.click(form.getByRole("button", { name: "Donate ₹501" }));
}

function stubConsentedPixel() {
  const fbq = vi.fn();
  window.fbq = fbq;
  // Automatic /donate measurement must not require a stored Allow choice.
  localStorage.removeItem(metaConsentKey);
  return () => fbq.mock.calls.filter((call) => call[2] === "Donate");
}

describe("Website end-to-end flows", () => {
  it("renders home page with local images, header, hero carousel, testimonials, FAQs, and footer", async () => {
    const { container } = await renderAt("/");

    expect(await screen.findByText(/No one should sleep hungry\./i)).toBeInTheDocument();
    expect(screen.getByText(/Words from people who walk with us\./i)).toBeInTheDocument();
    expect(screen.getByText(/Clear answers to your questions\./i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Privacy Policy/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open navigation menu" })).toBeInTheDocument();

    const imgs = Array.from(container.querySelectorAll("img"));
    expect(imgs.length).toBeGreaterThan(5);
    for (const img of imgs) {
      const src = img.getAttribute("src") ?? "";
      expect(src).not.toBe("");
      expect(src).not.toMatch(/^https?:\/\//);
    }

    fireEvent.keyDown(screen.getByRole("region", { name: "Our causes" }), { key: "ArrowRight" });
    expect(screen.getByText(/Support a woman\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next testimonial" }));
    expect(screen.getByText("Anjali Verma")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Is my online donation safe\?/i }));
    expect(await screen.findByText(/never ask for your PIN/i)).toBeInTheDocument();

    const meter = screen.getByRole("progressbar", { name: /Donation progress level/i });
    expect(meter).toHaveAttribute("aria-valuenow", "501");

    fireEvent.click(screen.getByRole("button", { name: /Full community seva/i }));
    expect(meter).toHaveAttribute("aria-valuenow", "21000");
    expect(screen.getByText(/100% Full Drive/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Donation amount in rupees/i), {
      target: { value: "5000" },
    });
    expect(meter).toHaveAttribute("aria-valuenow", "5000");
    expect(screen.getByRole("button", { name: /Donate ₹5,000 Now/i })).toBeInTheDocument();

    const floatingWrapper = container.querySelector("div.fixed.inset-x-0");
    expect(floatingWrapper).toHaveAttribute("aria-hidden", "true");
    const heroSec = container.querySelector("main > section");
    if (heroSec) {
      vi.spyOn(heroSec, "getBoundingClientRect").mockReturnValue({
        bottom: -80,
        top: -800,
        left: 0,
        right: 375,
        width: 375,
        height: 720,
        x: 0,
        y: -800,
        toJSON: () => ({}),
      });
    }
    Object.defineProperty(window, "scrollY", { value: 600, configurable: true });
    fireEvent.scroll(window);
    expect(floatingWrapper).toHaveAttribute("aria-hidden", "false");

    const form = document.getElementById("home-donate")!;
    const rect = form.getBoundingClientRect();
    const bounds = vi.spyOn(form, "getBoundingClientRect");
    bounds.mockReturnValue({ ...rect, top: 62, bottom: 572 });
    fireEvent.scroll(window);
    expect(floatingWrapper).toHaveAttribute("aria-hidden", "true");
    expect(floatingWrapper?.querySelector("button")).toHaveAttribute("tabindex", "-1");

    bounds.mockReturnValue({ ...rect, top: -520, bottom: -10 });
    fireEvent.scroll(window);
    expect(floatingWrapper).toHaveAttribute("aria-hidden", "false");
    expect(floatingWrapper?.querySelector("button")).toHaveAttribute("tabindex", "0");
  });

  it("keeps the floating donation button clear of the footer and its refund link", async () => {
    const { container } = await renderAt("/about");
    const footer = await screen.findByRole("contentinfo");
    const shortcut = container.querySelector("div.fixed.inset-x-0 button");
    const rect = footer.getBoundingClientRect();
    const bounds = vi.spyOn(footer, "getBoundingClientRect");
    const footerAt = (top: number) => ({ ...rect, top, bottom: top + 1400 });
    const outside = footerAt(window.innerHeight);
    const previousScroll = window.scrollY;
    try {
      Object.defineProperty(window, "scrollY", { value: 600, configurable: true });
      bounds.mockReturnValue(outside);
      fireEvent.scroll(window);
      expect(shortcut).toBeEnabled();

      bounds.mockReturnValue(footerAt(window.innerHeight - 1));
      fireEvent.scroll(window);
      expect(shortcut).toBeDisabled();
      expect(shortcut).toHaveAttribute("tabindex", "-1");

      bounds.mockReturnValue(outside);
      fireEvent.resize(window);
      expect(shortcut).toBeEnabled();

      bounds.mockReturnValue(footerAt(-800));
      fireEvent.scroll(window);
      expect(shortcut).toBeDisabled();
      fireEvent.click(within(footer).getByRole("link", { name: "Refund & Cancellation" }));
      expect(
        await screen.findByRole("heading", { name: "Refund and Cancellation Policy" }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    } finally {
      Object.defineProperty(window, "scrollY", { value: previousScroll, configurable: true });
    }
  });

  it("opens Details directly for a homepage preset and preserves the draft when editing it", async () => {
    await renderAt("/");
    const home = within(await screen.findByRole("region", { name: /Support Today’s Seva/ }));
    fireEvent.click(home.getByRole("button", { name: /₹11,000/ }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(home.getByRole("button", { name: "Donate ₹11,000 Now" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Your details" }));
    expect(dialog.getByRole("button", { name: "Donate ₹11,000" })).toBeVisible();
    fireEvent.change(dialog.getByLabelText(/Full name/), { target: { value: "Asha Devi" } });
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    expect(dialog.getByRole("button", { name: "₹11,000" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(dialog.getByRole("button", { name: "₹1,101" }));
    fireEvent.click(dialog.getByRole("button", { name: "Continue with ₹1,101" }));
    expect(dialog.getByLabelText(/Full name/)).toHaveValue("Asha Devi");
    expect(dialog.getByRole("button", { name: "Donate ₹1,101" })).toBeVisible();
  });

  it("keeps invalid custom amounts out of checkout and opens the default gift on Details", async () => {
    await renderAt("/");
    const home = within(await screen.findByRole("region", { name: /Support Today’s Seva/ }));
    const input = home.getByLabelText(/Donation amount in rupees/);
    for (const value of ["", "9", "1.5", "1000001"]) {
      fireEvent.change(input, { target: { value } });
      expect(home.getByRole("button", { name: "Donate Now" })).toBeDisabled();
    }
    fireEvent.click(home.getByRole("button", { name: /Family meal support/ }));
    fireEvent.click(home.getByRole("button", { name: "Donate ₹501 Now" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Your details" }));
    expect(dialog.getByRole("button", { name: "Donate ₹501" })).toBeVisible();
  });

  it("shares all seven amounts and the custom option between home and checkout", async () => {
    await renderAt("/");
    const home = within(await screen.findByRole("region", { name: /Support Today’s Seva/ }));
    const meter = home.getByRole("progressbar");
    const homeAmount = home.getByLabelText(/Donation amount in rupees/);
    expect(meter).toHaveAttribute("aria-valuemax", "21000");
    for (const amount of DONATION_PRESETS) {
      const preset = home.getByRole("button", { name: new RegExp(formatINR(amount) + "$") });
      fireEvent.click(preset);
      expect(preset).toHaveAttribute("aria-pressed", "true");
      expect(homeAmount).toHaveValue(String(amount));
      expect(meter).toHaveAttribute("aria-valuenow", String(amount));
    }
    fireEvent.click(home.getByRole("button", { name: /Custom/ }));
    expect(homeAmount).toHaveFocus();
    expect(homeAmount).toHaveValue("");
    fireEvent.change(homeAmount, { target: { value: "32000" } });
    expect(meter).toHaveAttribute("aria-valuenow", "21000");
    fireEvent.click(home.getByRole("button", { name: /Donate ₹32,000 Now/ }));
    const dialog = within(await screen.findByRole("dialog", { name: "Your details" }));
    expect(dialog.getByText("Details")).toHaveAttribute("aria-current", "step");
    expect(dialog.getByText("Feed the Hungry")).toBeVisible();
    expect(dialog.getByRole("button", { name: "Donate ₹32,000" })).toBeVisible();
    expect(dialog.queryByLabelText(/Enter your own amount/)).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    const field = dialog.getByLabelText(/Enter your own amount/);
    const custom = dialog.getByRole("button", { name: "Custom" });
    expect(field).toHaveValue("32000");
    expect(custom).toHaveAttribute("aria-pressed", "true");
    for (const amount of DONATION_PRESETS) {
      const preset = dialog.getByRole("button", { name: formatINR(amount) });
      fireEvent.click(preset);
      expect(preset).toHaveAttribute("aria-pressed", "true");
      expect(field).toHaveValue(String(amount));
      expect(custom).toHaveAttribute("aria-pressed", "false");
    }
    fireEvent.click(custom);
    expect(field).toHaveFocus();
    expect(field).toHaveValue("");
    expect(dialog.queryByRole("alert")).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole("button", { name: "Continue" }));
    expect(field).toHaveAttribute("aria-invalid", "true");
    fireEvent.click(dialog.getByRole("button", { name: "₹21,000" }));
    fireEvent.click(dialog.getByRole("button", { name: "Continue with ₹21,000" }));
    expect(dialog.getByRole("button", { name: "Donate ₹21,000" })).toBeVisible();
  });

  it("opens the mobile navigation drawer from header", async () => {
    await renderAt("/");
    const menuBtn = await screen.findByRole("button", { name: "Open navigation menu" });
    fireEvent.click(menuBtn);
    expect(await screen.findByRole("navigation", { name: "Mobile" })).toBeInTheDocument();
  });

  it("filters gallery photos by category and opens lightbox", async () => {
    const { container } = await renderAt("/gallery");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Our Gallery" }),
    ).toBeInTheDocument();

    const imgs = Array.from(container.querySelectorAll("img"));
    expect(imgs.length).toBeGreaterThanOrEqual(254);
    for (const img of imgs) {
      expect(img.getAttribute("src") ?? "").not.toMatch(/^https?:\/\//);
    }

    fireEvent.click(screen.getByRole("button", { name: "Women empowerment" }));
    const womenCards = screen.getAllByRole("button", { name: /Open photo:/i });
    expect(womenCards.length).toBe(32);

    fireEvent.click(womenCards[0]!);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/01 \/ 32/)).toBeInTheDocument();
  });

  it("cycles through all 5 HD hero slides via keyboard navigation", async () => {
    await renderAt("/");
    const region = await screen.findByRole("region", { name: "Our causes" });
    const hero = within(region);
    expect(hero.getByText(/No one should sleep hungry\./i)).toBeInTheDocument();
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(hero.getByText(/Support a woman\./i)).toBeInTheDocument();
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(hero.getByText(/Kindness for every living being\./i)).toBeInTheDocument();
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(hero.getByText(/A greener tomorrow starts today\./i)).toBeInTheDocument();
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(hero.getByText(/Fresh meals, served with dignity\./i)).toBeInTheDocument();
    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(hero.getByText(/A greener tomorrow starts today\./i)).toBeInTheDocument();
  });

  it("puts the editable amount between the appeal title and the single Donate action", async () => {
    await renderAt("/donate");
    const region = await screen.findByRole("region", { name: /Support our Mission/i });
    const appeal = within(region);
    const amount = appeal.getByLabelText(/Donation amount in rupees/);
    const action = appealDonateButton();
    expect(region.querySelectorAll('button[aria-haspopup="dialog"]')).toHaveLength(1);
    expect(appeal.getByRole("heading", { level: 1 })).toAppearBefore(amount);
    expect(amount).toAppearBefore(action);
    for (const preset of DONATION_PRESETS) {
      fireEvent.click(appeal.getByRole("button", { name: new RegExp(formatINR(preset) + "$") }));
      expect(action).toHaveAccessibleName("Donate " + formatINR(preset) + " Now");
      expect(amount).toHaveValue(String(preset));
    }
    fireEvent.click(appeal.getByRole("button", { name: /Custom/ }));
    expect(amount).toHaveFocus();
    expect(action).toBeDisabled();
    fireEvent.change(amount, { target: { value: "1725" } });
    fireEvent.click(action);
    const details = within(await screen.findByRole("dialog", { name: "Your details" }));
    expect(details.getByRole("button", { name: "Donate ₹1,725" })).toBeVisible();
    expect(details.getByText("Feed the Hungry")).toBeVisible();
  });

  it("keeps ad campaign presets and lets donors change the amount before a transfer", async () => {
    await renderAt("/donate?cause=women&amount=2500#donation-form");
    expect(
      await screen.findByRole("heading", { level: 1, name: /Help a woman earn her own income/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Donation amount in rupees/)).toHaveValue("2500");
    expect(appealDonateButton()).toHaveAccessibleName("Donate ₹2,500 Now");
    fireEvent.click(appealDonateButton());
    const details = within(await screen.findByRole("dialog", { name: "Your details" }));
    expect(details.getByRole("button", { name: "Donate ₹2,500" })).toBeVisible();
    fireEvent.click(details.getByRole("button", { name: "Back" }));
    expect(details.getByRole("combobox", { name: /I want to support/ })).toHaveTextContent(
      /women/i,
    );
    expect(screen.getByRole("button", { name: /Continue with ₹2,500/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "₹1,101" }));
    expect(screen.getByRole("button", { name: "₹1,101" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(screen.getByLabelText(/Enter your own amount/i), { target: { value: "9" } });
    expect(screen.getByRole("alert")).toHaveTextContent(/at least ₹10/i);
  });

  it("fits the mounted dialog to the visual viewport and restores it after keyboard dismissal", async () => {
    const viewport = Object.assign(new EventTarget(), {
      height: window.innerHeight,
      scale: 1,
      offsetTop: 0,
    });
    vi.stubGlobal("visualViewport", viewport);
    try {
      await renderAt("/donate");
      await screen.findByRole("heading", { name: /Support our Mission/i });
      fireEvent.click(appealDonateButton());
      const dialog = await screen.findByRole("dialog");
      viewport.height = 300;
      viewport.offsetTop = 40;
      viewport.dispatchEvent(new Event("resize"));
      await waitFor(() => expect(dialog).toHaveAttribute("data-compact"));
      expect(dialog).toHaveAttribute("data-keyboard");
      expect(dialog.style.getPropertyValue("--sheet-height")).toBe("300px");
      expect(dialog.style.getPropertyValue("--sheet-top")).toBe("40px");
      viewport.height = window.innerHeight;
      viewport.offsetTop = 0;
      viewport.dispatchEvent(new Event("resize"));
      await waitFor(() => expect(dialog).not.toHaveAttribute("data-compact"));
      expect(dialog).not.toHaveAttribute("data-keyboard");
      expect(dialog.style.getPropertyValue("--sheet-top")).toBe("0px");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps the chosen cause, occasion and maximum amount when going back", async () => {
    await renderAt("/donate");
    await screen.findByRole("heading", { name: /Support our Mission/i });
    const button = appealDonateButton();
    fireEvent.focus(button);
    fireEvent.click(button);
    const dialog = within(await screen.findByRole("dialog", { name: "Your details" }));
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    const cause = () => dialog.getByRole("combobox", { name: /I want to support/ });
    const occasion = () => dialog.getByRole("combobox", { name: "Occasion" });
    fireEvent.click(cause());
    const menu = await screen.findByRole("listbox", { name: /I want to support/ });
    expect(within(menu).getAllByRole("option")).toHaveLength(5);
    fireEvent.click(within(menu).getByRole("option", { name: "Where Most Needed" }));
    await waitFor(() => expect(cause()).toHaveAttribute("aria-expanded", "false"));
    fireEvent.change(dialog.getByLabelText(/Enter your own amount/), {
      target: { value: "1000000" },
    });
    fireEvent.click(dialog.getByRole("checkbox", { name: /Dedicate this donation/ }));
    fireEvent.keyDown(occasion(), { key: "Enter" });
    const memory = await screen.findByRole("option", { name: "In memory of a loved one" });
    fireEvent.keyDown(memory, { key: "Enter" });
    await waitFor(() => expect(occasion()).toHaveAttribute("aria-expanded", "false"));
    fireEvent.click(dialog.getByRole("button", { name: /Continue with ₹10,00,000/ }));
    expect(dialog.getByText("Where Most Needed")).toBeVisible();
    expect(dialog.getByText("₹10,00,000")).toBeVisible();
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    expect(cause()).toHaveTextContent("Where Most Needed");
    expect(occasion()).toHaveTextContent("In memory of a loved one");
    expect(dialog.getByLabelText(/Enter your own amount/)).toHaveValue("1000000");
  });

  it("keeps quick amounts, the editable amount and the dedicated gift in sync", async () => {
    await renderAt("/donate");
    await screen.findByRole("heading", { name: /Support our Mission/i });
    fireEvent.click(appealDonateButton());
    const dialog = within(await screen.findByRole("dialog", { name: "Your details" }));
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    const amount = dialog.getByLabelText(/Enter your own amount/);
    const preset = dialog.getByRole("button", { name: "₹5,001" });
    fireEvent.click(preset);
    expect(amount).toHaveValue("5001");
    fireEvent.change(amount, { target: { value: "1250" } });
    expect(preset).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(dialog.getByRole("checkbox", { name: /Dedicate this donation/ }));
    fireEvent.change(dialog.getByLabelText(/In honour/), { target: { value: "Sunita" } });
    fireEvent.click(dialog.getByRole("button", { name: /Continue with ₹1,250/ }));
    fireEvent.click(dialog.getByRole("button", { name: /Donate ₹1,250/ }));
    expect(dialog.getByText(/Please check these fields/)).toBeVisible();
    fireEvent.click(dialog.getByRole("button", { name: "Mobile number" }));
    expect(dialog.getByLabelText(/Mobile number/)).toHaveFocus();
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    expect(dialog.getByLabelText(/In honour/)).toHaveValue("Sunita");
    expect(dialog.getByLabelText(/Enter your own amount/)).toHaveValue("1250");
  });

  it("preserves the draft across Back and requires confirmation to discard it", async () => {
    await renderAt("/donate");
    await screen.findByRole("heading", { name: /Support our Mission/i });
    fireEvent.click(appealDonateButton());
    const dialog = within(await screen.findByRole("dialog", { name: "Your details" }));
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    const amount = dialog.getByLabelText(/Enter your own amount/);
    for (const value of ["-20", "0", "1.5", "1e3", "1000001"]) {
      fireEvent.change(amount, { target: { value } });
      fireEvent.click(dialog.getByRole("button", { name: "Continue" }));
      expect(amount).toHaveAttribute("aria-invalid", "true");
    }
    fireEvent.change(amount, { target: { value: "1299" } });
    fireEvent.click(dialog.getByRole("button", { name: /Continue with ₹1,299/ }));
    fireEvent.change(dialog.getByLabelText(/Full name/), { target: { value: "Asha Devi" } });
    fireEvent.click(dialog.getByRole("button", { name: "Back" }));
    expect(dialog.getByLabelText(/Enter your own amount/)).toHaveValue("1299");
    fireEvent.click(dialog.getByRole("button", { name: /Continue with ₹1,299/ }));
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));
    fireEvent.click(dialog.getByText("Keep editing", { exact: true }));
    expect(dialog.getByLabelText(/Full name/)).toHaveValue("Asha Devi");
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));
    fireEvent.click(dialog.getByRole("button", { name: "Discard" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("keeps the validated draft and offers bank transfer on a server configuration outage", async () => {
    const api = vi.fn(async () => Response.json({ error: "configuration" }, { status: 503 }));
    const sdk = vi.fn();
    vi.stubGlobal("fetch", api);
    vi.stubGlobal("Razorpay", sdk);
    try {
      await renderAt("/donate");
      await screen.findByRole("heading", { name: /Support our Mission/i });
      fireEvent.click(appealDonateButton());
      const form = within(await screen.findByRole("dialog"));
      expect(form.getByText("Details")).toHaveAttribute("aria-current", "step");
      fireEvent.change(form.getByLabelText(/Full name/), { target: { value: "Asha Devi" } });
      fireEvent.change(form.getByLabelText(/Email address/), {
        target: { value: "asha@example.org" },
      });
      fireEvent.change(form.getByLabelText(/Mobile number/), { target: { value: "9876543210" } });
      fireEvent.click(form.getByRole("button", { name: "Donate ₹501" }));
      await screen.findByText("Online donations are temporarily unavailable");
      fireEvent.click(screen.getByRole("button", { name: "Use bank transfer" }));
      await screen.findByLabelText(/Bank reference \(UTR\)/i);
      expect(sessionStorage.getItem("adf.donation.active.v1")).toBeNull();
      expect(sdk).not.toHaveBeenCalled();
      expect(api).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("opens UPI once on a rapid double submit and only checks status after reload", async () => {
    const open = vi.fn();
    const api = vi.fn(async (url: string) =>
      Response.json({
        amount: 50100,
        reference: "ADF-test",
        cause: "food",
        orderId: "order_test123",
        key: "rzp_test_fixture",
        status: url.endsWith("create") ? "created" : "authorized",
      }),
    );
    const options: ConstructorParameters<NonNullable<Window["Razorpay"]>>[0][] = [];
    vi.stubGlobal("fetch", api);
    vi.stubGlobal(
      "Razorpay",
      class {
        constructor(o: (typeof options)[number]) {
          options.push(o);
        }
        open = open;
        close() {}
        on() {}
      },
    );
    try {
      await renderAt("/donate");
      await screen.findByRole("heading", { name: /Support our Mission/i });
      fireEvent.click(appealDonateButton());
      const form = within(await screen.findByRole("dialog"));
      expect(form.getByText("Details")).toHaveAttribute("aria-current", "step");
      fireEvent.change(form.getByLabelText(/Full name/), { target: { value: "Asha Devi" } });
      fireEvent.change(form.getByLabelText(/Email address/), {
        target: { value: "asha@example.org" },
      });
      fireEvent.change(form.getByLabelText(/Mobile number/), { target: { value: "9876543210" } });
      const button = form.getByRole("button", { name: "Donate ₹501" });
      act(() => {
        button.click();
        button.click();
      });
      await waitFor(() => expect(open).toHaveBeenCalledTimes(1));
      expect(options[0]).toMatchObject({
        currency: "INR",
        order_id: "order_test123",
        amount: 50100,
        prefill: { method: "upi", contact: "+919876543210" },
      });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(sessionStorage.getItem("adf.donation.active.v1")).toMatch(/^[0-9a-f-]{36}$/);
      act(() =>
        options[0]!.handler({
          razorpay_payment_id: "pay_example",
          razorpay_order_id: "order_test123",
          razorpay_signature: "0".repeat(64),
        }),
      );
      await screen.findByText("Your payment is being verified.");
      expect(screen.queryByText("Download receipt")).not.toBeInTheDocument();
      await renderAt("/donate");
      await screen.findByText("Your payment is being verified.");
      expect(open).toHaveBeenCalledTimes(1);
      expect(api.mock.calls.map(([url]) => url)).toEqual([
        "/api/donations/create",
        "/api/donations/verify",
        "/api/donations/status",
      ]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("waits for backend capture, then opens the confirmation route and counts the donation once", async () => {
    const donateCalls = stubConsentedPixel();
    let release!: () => void;
    const lockGate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const lockRequest = vi.fn(async (_id, _options, send) => {
      await lockGate;
      send();
    });
    Object.defineProperty(navigator, "locks", {
      configurable: true,
      value: { request: lockRequest },
    });
    const { open, options } = stubDonationCheckout();
    const captured: PaymentResult = {
      ...checkoutResult,
      status: "captured",
      receipt: {
        number: checkoutResult.reference,
        name: "Asha Devi",
        paymentId: "pay_fixture123",
        date: "2026-12-22T00:00:00Z",
        test: false,
        taxRequested: false,
      },
    };
    const api = vi.fn(async (url: string) =>
      Response.json(
        url.endsWith("create")
          ? { ...checkoutResult, status: "created" }
          : url.endsWith("verify")
            ? { ...checkoutResult, status: "authorized" }
            : captured,
      ),
    );
    vi.stubGlobal("fetch", api);
    const { router } = await renderAt("/donate?utm_source=facebook");
    await submitDonationDetails();
    await waitFor(() => expect(open).toHaveBeenCalledOnce());
    expect(donateCalls()).toEqual([]);

    const proof = {
      razorpay_order_id: checkoutResult.orderId,
      razorpay_payment_id: captured.receipt!.paymentId,
      razorpay_signature: "0".repeat(64),
    };
    act(() => options[0]!.handler(proof));
    expect(await screen.findByText("Your payment is being verified.")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/donate");
    expect(donateCalls()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Check payment status" }));

    await waitFor(() => expect(lockRequest).toHaveBeenCalledOnce());
    expect(router.state.location.pathname).toBe("/donate");
    expect(donateCalls()).toEqual([]);
    release();

    expect(await screen.findByText("Payment verified. Your receipt is ready.")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/donation-confirmation");
    expect(screen.getByRole("button", { name: "Download receipt" })).toBeInTheDocument();
    expect(sessionStorage.getItem(sessionKey)).toBeNull();
    act(() => options[0]!.handler(proof));
    expect(donateCalls()).toEqual([
      [
        "trackSingle",
        META_PIXEL_ID,
        "Donate",
        { value: 501, currency: "INR" },
        { eventID: "donate:pay_fixture123" },
      ],
    ]);

    await renderAt("/donation-confirmation");
    expect(await screen.findByText("Payment verified. Your receipt is ready.")).toBeInTheDocument();
    expect(api.mock.calls.map(([url]) => url)).toEqual([
      "/api/donations/create",
      "/api/donations/verify",
      "/api/donations/status",
      "/api/donations/status",
    ]);
    expect(donateCalls()).toHaveLength(1);
  });

  it.each(["failed", "cancelled"] as const)(
    "takes a verified %s checkout to the working contact route",
    async (status) => {
      const donateCalls = stubConsentedPixel();
      const { open, on, options } = stubDonationCheckout();
      const api = vi.fn(async (url: string, init: RequestInit) => {
        const data = JSON.parse(String(init.body));
        if (url.endsWith("create")) return Response.json({ ...checkoutResult, status: "created" });
        expect(data.closed).toBe(status === "cancelled");
        return Response.json({ ...checkoutResult, status });
      });
      vi.stubGlobal("fetch", api);
      const { router } = await renderAt("/donate");
      await submitDonationDetails();
      await waitFor(() => expect(open).toHaveBeenCalledOnce());
      act(() => {
        if (status === "cancelled") options[0]!.modal.ondismiss();
        else on.mock.calls[0]![1]();
      });
      expect(await screen.findByText(`Payment ${status}.`)).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: /contact us/i })).toBeInTheDocument();
      expect(router.state.location.pathname).toBe("/contact");
      expect(sessionStorage.getItem(sessionKey)).toBeNull();
      expect(donateCalls()).toEqual([]);
    },
  );

  it("does not trust a direct confirmation URL, even if it carries payment or status parameters", async () => {
    const donateCalls = stubConsentedPixel();
    const api = vi.fn();
    vi.stubGlobal("fetch", api);
    await renderAt(
      "/donation-confirmation?status=captured&razorpay_payment_id=pay_fake123&value=501",
    );
    expect(
      screen.getByRole("heading", { name: "Verify a UPI or bank transfer" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Download receipt" })).not.toBeInTheDocument();
    expect(sessionStorage.getItem(receiptSessionKey)).toBeNull();
    expect(api).not.toHaveBeenCalled();
    expect(donateCalls()).toEqual([]);
  });

  it("shows an already captured receipt on checkout recovery without sending Donate on refresh", async () => {
    const donateCalls = stubConsentedPixel();
    const token = crypto.randomUUID();
    const reference = "ADF-recovered-capture";
    sessionStorage.setItem(sessionKey, token);
    const api = vi.fn(async () =>
      Response.json({
        ...checkoutResult,
        reference,
        status: "captured",
        receipt: {
          number: reference,
          name: "Asha Devi",
          paymentId: "pay_recovered123",
          date: "2026-12-22T00:00:00Z",
          test: false,
          taxRequested: false,
        },
      }),
    );
    vi.stubGlobal("fetch", api);
    const { router } = await renderAt("/donate");
    expect(await screen.findByText("Payment verified. Your receipt is ready.")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/donation-confirmation");
    expect(api).toHaveBeenCalledOnce();
    expect(donateCalls()).toEqual([]);
  });

  it.each([
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1",
  ])("opens Standard Checkout in place on mobile (%s)", async (userAgent) => {
    const submitSpy = vi.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(() => {});
    const uaSpy = vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
    const open = vi.fn();
    const options: ConstructorParameters<NonNullable<Window["Razorpay"]>>[0][] = [];
    const api = vi.fn(async (url: string) =>
      Response.json({
        amount: 50100,
        reference: "ADF-mobile-test",
        cause: "food",
        orderId: "order_mobile123",
        key: "rzp_live_mobilekey",
        status: url.endsWith("/create") ? "created" : "cancelled",
      }),
    );
    vi.stubGlobal("fetch", api);
    vi.stubGlobal(
      "Razorpay",
      class {
        constructor(option: (typeof options)[number]) {
          options.push(option);
        }
        open = open;
        close() {}
        on() {}
      },
    );
    try {
      await renderAt("/donate");
      await screen.findByRole("heading", { name: /Support our Mission/i });
      fireEvent.click(appealDonateButton());
      const form = within(await screen.findByRole("dialog"));
      fireEvent.change(form.getByLabelText(/Full name/), { target: { value: "Asha Devi" } });
      fireEvent.change(form.getByLabelText(/Email address/), {
        target: { value: "asha@example.org" },
      });
      fireEvent.change(form.getByLabelText(/Mobile number/), { target: { value: "9876543210" } });
      fireEvent.click(form.getByRole("button", { name: "Donate ₹501" }));

      await waitFor(() => expect(open).toHaveBeenCalledTimes(1));
      expect(options[0]).toMatchObject({
        key: "rzp_live_mobilekey",
        order_id: "order_mobile123",
        prefill: { name: "Asha Devi", email: "asha@example.org", contact: "+919876543210" },
      });
      expect(options[0]).not.toHaveProperty("callback_url");
      expect(submitSpy).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      act(() => options[0]!.modal.ondismiss());
      await screen.findByText("Payment cancelled.");
      expect(api.mock.calls.map(([url]) => url)).toEqual([
        "/api/donations/create",
        "/api/donations/status",
      ]);
    } finally {
      submitSpy.mockRestore();
      uaSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("offers an on-site retry when the checkout script fails to load", async () => {
    const preload = 'link[rel="preload"][href="https://checkout.razorpay.com/v1/checkout.js"]';
    document.head.querySelector(preload)?.remove();
    const submitSpy = vi.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(() => {});
    const appendSpy = vi.spyOn(document.head, "appendChild").mockImplementation((node) => {
      if (node instanceof HTMLScriptElement && node.src.includes("checkout.razorpay.com")) {
        queueMicrotask(() => node.onerror?.(new Event("error")));
      }
      return node;
    });
    const api = vi.fn(async () =>
      Response.json({
        amount: 50100,
        reference: "ADF-desktop-fallback",
        cause: "food",
        orderId: "order_fallback123",
        key: "rzp_live_desktopkey",
        status: "created",
      }),
    );
    vi.stubGlobal("fetch", api);
    try {
      await renderAt("/donate");
      await screen.findByRole("heading", { name: /Support our Mission/i });
      fireEvent.click(appealDonateButton());
      const form = within(await screen.findByRole("dialog"));
      expect(document.head.querySelector(preload)).toHaveAttribute("as", "script");
      expect(api).not.toHaveBeenCalled();
      fireEvent.change(form.getByLabelText(/Full name/), { target: { value: "Asha Devi" } });
      fireEvent.change(form.getByLabelText(/Email address/), {
        target: { value: "asha@example.org" },
      });
      fireEvent.change(form.getByLabelText(/Mobile number/), { target: { value: "9876543210" } });
      fireEvent.click(form.getByRole("button", { name: "Donate ₹501" }));

      await screen.findByRole("heading", { name: "Checkout couldn’t open" });
      expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
      expect(submitSpy).not.toHaveBeenCalled();
    } finally {
      document.head.querySelector(preload)?.remove();
      appendSpy.mockRestore();
      submitSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("opens the appeal at #donation-form, validates 80G fields and displays manual bank details", async () => {
    const donateCalls = stubConsentedPixel();
    const api = vi.fn();
    vi.stubGlobal("fetch", api);
    await renderAt("/donate?cause=food#donation-form");
    expect(
      await screen.findByRole("heading", { name: /Support our Mission/i }),
    ).toBeInTheDocument();
    expect(document.getElementById("donation-form")).toBeInTheDocument();
    expect(document.querySelector("#donation-form h1")).toBeInTheDocument();
    fireEvent.click(appealDonateButton());
    await screen.findByRole("dialog");

    expect(screen.getByText("Details")).toHaveAttribute("aria-current", "step");

    // Step 2: Donor Details & 80G
    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: "Asha" } });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: "asha@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Mobile number/i), {
      target: { value: "9876543210" },
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /Request an 80G receipt/i }));
    fireEvent.click(screen.getByRole("button", { name: /Donate ₹501/i }));
    expect(await screen.findByText(/Enter a valid PAN/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/PAN number/i), { target: { value: "abhcs6171p" } });
    fireEvent.change(screen.getByRole("textbox", { name: /Full postal address/i }), {
      target: { value: "12 Main Road, North West Delhi 110036" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Use bank transfer instead/i }));

    expect(
      await screen.findByRole("heading", { name: /₹501 for Feed the Hungry/i }),
    ).toBeInTheDocument();
    const reference = screen.getByLabelText(/Bank reference \(UTR\)/i);
    fireEvent.click(screen.getByRole("button", { name: "Enter bank reference" }));
    expect(reference).toHaveFocus();
    fireEvent.change(reference, { target: { value: "NEFT123456" } });
    const draft = decodeURIComponent(
      screen.getByRole("link", { name: "Email transfer details" }).getAttribute("href")!,
    );
    expect(draft).toContain("Bank transfer reference: NEFT123456");
    expect(draft).not.toMatch(/ABHCS6171P|12 Main Road/i);
    const bankDialog = within(screen.getByRole("dialog"));
    expect(bankDialog.getByText("2221258042647284")).toBeInTheDocument();
    expect(bankDialog.getByText("AUBL0002580")).toBeInTheDocument();
    expect(bankDialog.getByText(/for manual confirmation/i)).toBeInTheDocument();
    expect(api).not.toHaveBeenCalled();
    expect(donateCalls()).toEqual([]);
  });

  it("opens the contact form with volunteering selected", async () => {
    await renderAt("/get-involved");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Get Involved" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Volunteer with us" }));
    expect(await screen.findByRole("combobox", { name: /How can we help/i })).toHaveTextContent(
      "Volunteer with us",
    );
  });

  it("validates required phone with optional email and opens WhatsApp directly on /contact", async () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    try {
      await renderAt("/contact");
      expect(
        await screen.findByRole("heading", { name: /Let's get in touch/i }),
      ).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText(/Your name/i), { target: { value: "Rahul Sharma" } });
      fireEvent.change(screen.getByLabelText(/Message/i), {
        target: { value: "We would like to donate fresh surplus food from a family event." },
      });
      // Submitting without phone must fail validation even though email is optional.
      fireEvent.click(screen.getByRole("button", { name: /Send on WhatsApp/i }));
      expect(
        await screen.findByText(/Enter a valid 10-digit Indian phone number/i),
      ).toBeInTheDocument();
      expect(openSpy).not.toHaveBeenCalled();

      // Provide required phone, leave optional email blank, and submit.
      fireEvent.change(screen.getByLabelText(/Phone number/i), {
        target: { value: "+91 98765 43210" },
      });
      fireEvent.click(screen.getByRole("button", { name: /Send on WhatsApp/i }));

      await waitFor(() => {
        expect(screen.getByText(/Opening WhatsApp/i)).toBeInTheDocument();
      });
      expect(openSpy).toHaveBeenCalledTimes(1);
      const [waUrl] = openSpy.mock.calls[0]!;
      expect(String(waUrl)).toContain("https://wa.me/919560772533?text=");
      expect(decodeURIComponent(String(waUrl))).toContain("Rahul Sharma");
      expect(decodeURIComponent(String(waUrl))).toContain("+919876543210");
      expect(screen.getByRole("link", { name: /Open WhatsApp/i })).toHaveAttribute(
        "href",
        expect.stringContaining("https://wa.me/919560772533?text="),
      );
      expect(screen.getByRole("link", { name: /Send via Email/i })).toHaveAttribute(
        "href",
        expect.stringContaining("mailto:shrimatianitadevi.foundation16@gmail.com"),
      );
    } finally {
      openSpy.mockRestore();
    }
  });

  it("renders transparency, what-we-do, about, and legal routes", async () => {
    await renderAt("/transparency");
    expect(
      await screen.findByRole("heading", { name: /Bank transfer details/i }),
    ).toBeInTheDocument();
    expect(screen.getByAltText(/Foundation UPI payment QR code/i)).toBeInTheDocument();

    await renderAt("/what-we-do");
    expect(
      await screen.findByRole("heading", { name: /Four causes\. One promise of care\./i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /No one should sleep hungry\./i }),
    ).toBeInTheDocument();

    await renderAt("/about");
    expect(await screen.findByRole("heading", { level: 1, name: "About Us" })).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", {
        name: /A small act of care\. A big change in someone’s life\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Our promise" })).toBeInTheDocument();

    await renderAt("/privacy-policy-2");
    expect(await screen.findByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();

    await renderAt("/refund-cancellation");
    expect(
      await screen.findByRole("heading", { name: "Refund and Cancellation Policy" }),
    ).toBeInTheDocument();
  });

  it("switches entire site to Hindi from the mobile navigation drawer toggle", async () => {
    await renderAt("/");

    const menuBtn = await screen.findByRole("button", { name: "Open navigation menu" });
    fireEvent.click(menuBtn);

    const drawer = await screen.findByRole("dialog");
    const hindiBtn = within(drawer).getByRole("button", { name: "हिन्दी" });
    fireEvent.click(hindiBtn);

    expect(document.documentElement.lang).toBe("hi");
    expect(document.cookie).toContain("adf_locale=hi");

    expect(within(drawer).getByRole("link", { name: /हमारे बारे में/i })).toBeInTheDocument();
    expect(within(drawer).getByRole("link", { name: /हमारा कार्य/i })).toBeInTheDocument();
    expect(within(drawer).getByRole("link", { name: /गैलरी/i })).toBeInTheDocument();
    expect(within(drawer).getByRole("link", { name: /पारदर्शिता/i })).toBeInTheDocument();

    fireEvent.click(within(drawer).getByRole("button", { name: /close/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    expect(await screen.findByText(/कोई भूखा न सोए।/i)).toBeInTheDocument();
    expect(screen.getAllByText(/करुणा से कर्म तक/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/जो हमारे साथ खड़े हैं, उनके शब्द।/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "गोपनीयता नीति" })).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole("region", { name: "हमारे मुख्य उद्देश्य" }), {
      key: "ArrowRight",
    });
    expect(screen.getByText(/महिला सशक्त तो भविष्य सशक्त।/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "नेविगेशन मेन्यू खोलें" }));
    const reopenedDrawer = await screen.findByRole("dialog");
    fireEvent.click(within(reopenedDrawer).getByRole("button", { name: "English" }));
    expect(document.documentElement.lang).toBe("en");
    expect(await screen.findByText(/Support a woman\./i)).toBeInTheDocument();
  });

  it("renders Hindi /donate, /gallery, /contact, /transparency and legal pages when Hindi is active", async () => {
    document.cookie = "adf_locale=hi; path=/; max-age=3600";
    Element.prototype.scrollIntoView = vi.fn();

    await renderAt("/donate?cause=food#donation-form");
    expect(
      await screen.findByRole("heading", { name: /आगे बढ़ाएँ हमारा मिशन/i }),
    ).toBeInTheDocument();

    fireEvent.click(appealDonateButton());
    await screen.findByRole("dialog");
    expect(screen.getByText("विवरण")).toHaveAttribute("aria-current", "step");

    fireEvent.change(screen.getByLabelText(/पूरा नाम/i), { target: { value: "आशा" } });
    fireEvent.change(screen.getByLabelText(/ईमेल पता/i), {
      target: { value: "asha@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/मोबाइल नंबर/i), {
      target: { value: "9876543210" },
    });
    fireEvent.click(screen.getByRole("checkbox", { name: /80G रसीद का अनुरोध करें/i }));
    fireEvent.click(screen.getByRole("button", { name: /₹501 दान करें/i }));
    expect(await screen.findByText(/कृपया सही PAN लिखें/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/PAN नंबर/i), {
      target: { value: "ABHCS6171P" },
    });
    fireEvent.change(screen.getByLabelText(/पूरा डाक पता/i), {
      target: { value: "12 मेन रोड, दिल्ली 110036" },
    });
    fireEvent.click(screen.getByRole("button", { name: /बैंक ट्रांसफर से दान करें/i }));

    expect(
      await screen.findByRole("heading", { name: /भूखों को भोजन के लिए ₹501/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/बैंक संदर्भ/)).toBeInTheDocument();
    expect(within(screen.getByRole("dialog")).getByText("2221258042647284")).toBeInTheDocument();

    await renderAt("/gallery");
    expect(
      await screen.findByRole("heading", { level: 1, name: "हमारी गैलरी" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "महिला सशक्तिकरण" }));
    expect(screen.getAllByRole("button", { name: /तस्वीर देखें:/i }).length).toBe(32);

    await renderAt("/contact");
    expect(await screen.findByRole("heading", { name: /आइए संपर्क करें।/i })).toBeInTheDocument();

    await renderAt("/transparency");
    expect(
      await screen.findByRole("heading", { name: /बैंक ट्रांसफर विवरण/i }),
    ).toBeInTheDocument();

    await renderAt("/privacy-policy-2");
    expect(await screen.findByRole("heading", { name: "गोपनीयता नीति" })).toBeInTheDocument();
  }, 15000); // This integration case renders five full routes, including the image gallery.

  it("renders /food-donation and /cow-donation in English and Hindi", async () => {
    await renderAt("/food-donation");
    expect(
      await screen.findByRole("heading", { name: /No one should sleep hungry\./i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Reduce Food Waste").length).toBeGreaterThan(0);
    expect(screen.getByText("Atul Gautam")).toBeInTheDocument();

    await renderAt("/cow-donation");
    expect(
      await screen.findByRole("heading", {
        name: /Together, we can protect & care for every Gau Mata\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("First Roti for Cow")).toBeInTheDocument();
    expect(screen.queryAllByText("Sample photo")).toHaveLength(0);

    document.cookie = "adf_locale=hi; path=/; max-age=3600";
    await renderAt("/food-donation");
    expect(await screen.findByRole("heading", { name: /कोई भूखा न सोए।/i })).toBeInTheDocument();
    expect(screen.getAllByText("भोजन की बर्बादी रोकना").length).toBeGreaterThan(0);

    await renderAt("/cow-donation");
    expect(
      await screen.findByRole("heading", {
        name: /मिलकर हम हर गौ माता की रक्षा और सेवा कर सकते हैं।/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("गाय के लिए पहली रोटी")).toBeInTheDocument();
  });

  it("renders all new deep-content routes in English and Hindi", async () => {
    await renderAt("/women-empowerment");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();

    await renderAt("/nature-care");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.queryAllByText("Sample photo")).toHaveLength(0);

    await renderAt("/80g-certificate");
    expect((await screen.findAllByText(/BR\/2022\/055854/)).length).toBeGreaterThan(0);

    await renderAt("/donation");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();

    await renderAt("/donation-confirmation");
    expect(await screen.findByText(/2221258042647284/i)).toBeInTheDocument();

    await renderAt("/donor-dashboard");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();

    await renderAt("/blog");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();

    await renderAt("/category/blog");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();

    document.cookie = "adf_locale=hi; path=/; max-age=3600";
    await renderAt("/women-empowerment");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
    await renderAt("/blog");
    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("opens desktop Our Work dropdown with programme, campaign, and journal links in EN and HI", async () => {
    await renderAt("/");
    const trigger = await screen.findByRole("button", { name: /Our Work/i });
    fireEvent.keyDown(trigger, { key: "Enter" });

    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: /All programmes/i })).toHaveAttribute(
      "href",
      "/what-we-do",
    );
    expect(within(menu).getByRole("menuitem", { name: /Field Stories/i })).toHaveAttribute(
      "href",
      "/blog",
    );
    expect(within(menu).getByRole("menuitem", { name: /Food Donation Campaign/i })).toHaveAttribute(
      "href",
      "/food-donation",
    );
    expect(
      within(menu)
        .getAllByRole("menuitem", { name: /Women Empowerment/i })
        .some((el) => el.getAttribute("href") === "/women-empowerment"),
    ).toBe(true);
    expect(within(menu).getByRole("menuitem", { name: /Gau Seva Campaign/i })).toHaveAttribute(
      "href",
      "/cow-donation",
    );
    expect(
      within(menu)
        .getAllByRole("menuitem", { name: /Nature Care/i })
        .some((el) => el.getAttribute("href") === "/nature-care"),
    ).toBe(true);

    document.cookie = "adf_locale=hi; path=/; max-age=3600";
    await renderAt("/");
    const hiTrigger = await screen.findByRole("button", { name: /हमारा कार्य/i });
    fireEvent.keyDown(hiTrigger, { key: "Enter" });

    const hiMenu = await screen.findByRole("menu");
    expect(within(hiMenu).getByRole("menuitem", { name: /सभी पहलें/i })).toHaveAttribute(
      "href",
      "/what-we-do",
    );
    expect(within(hiMenu).getByRole("menuitem", { name: /भोजन दान अभियान/i })).toHaveAttribute(
      "href",
      "/food-donation",
    );
    expect(within(hiMenu).getByRole("menuitem", { name: /गौ सेवा अभियान/i })).toHaveAttribute(
      "href",
      "/cow-donation",
    );
  });

  it("renders redesigned /donate trust grid, copyable bank details, UPI QR, and 8 services in EN and HI", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { container } = await renderAt("/donate");
    expect(await screen.findByText("80G Tax Receipts")).toBeInTheDocument();
    expect(screen.getByText("Direct Bank & UPI")).toBeInTheDocument();
    expect(screen.getByText("Registered NGO BR/2022/055854")).toBeInTheDocument();
    expect(screen.getByText("Verified Ground Drives")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Direct Bank Transfer / UPI" })).toBeInTheDocument();
    expect(screen.getByAltText(/Foundation UPI payment QR code/i)).toBeInTheDocument();

    const copyAccBtn = screen.getByRole("button", { name: /Copy Account number/i });
    fireEvent.click(copyAccBtn);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("2221258042647284"));
    expect(await screen.findByText("Copied")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Our Services" })).toBeInTheDocument();
    const serviceCards = container.querySelectorAll("article");
    expect(serviceCards).toHaveLength(8);
    expect(container.textContent).not.toMatch(/Bhagwat Gita|Gurukul|Vridha Ashram/i);

    const gauSevaCard = screen.getByRole("heading", { name: "Gau Seva" }).closest("article")!;
    fireEvent.click(within(gauSevaCard).getByRole("button", { name: /Donate Now/i }));
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByRole("combobox", { name: /I want to support/i })).toHaveTextContent(
      "Cow Care",
    );
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));

    document.cookie = "adf_locale=hi; path=/; max-age=3600";
    await renderAt("/donate");
    expect(
      await screen.findByRole("heading", { name: "सीधे बैंक ट्रांसफर / UPI" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "हमारी सेवाएं" })).toBeInTheDocument();
    expect(screen.getByText("80G कर-छूट रसीदें")).toBeInTheDocument();
  });

  it("cycles AppealHeroCarousel slides right-to-left without overlay controls and supports keyboard stepping", async () => {
    await renderAt("/donate");
    const carousel = await screen.findByRole("region", { name: "Campaign photographs" });
    expect(within(carousel).queryAllByRole("button")).toHaveLength(0);

    const slides = Array.from(carousel.querySelectorAll<HTMLElement>("[aria-hidden]"));
    expect(slides).toHaveLength(7);
    const activeIndex = () => slides.findIndex((el) => el.getAttribute("aria-hidden") === "false");
    expect(activeIndex()).toBe(0);

    fireEvent.keyDown(carousel, { key: "ArrowRight" });
    expect(activeIndex()).toBe(1);

    fireEvent.keyDown(carousel, { key: "ArrowLeft" });
    expect(activeIndex()).toBe(0);

    fireEvent.keyDown(carousel, { key: "ArrowLeft" });
    expect(activeIndex()).toBe(5);

    fireEvent.keyDown(carousel, { key: "ArrowRight" });
    expect(activeIndex()).toBe(0);
    expect(carousel.firstElementChild).toHaveStyle({ transform: "translate3d(-600%, 0, 0)" });
  });
});
