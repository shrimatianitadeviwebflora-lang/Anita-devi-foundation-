import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { photos } from "@/content/site";
import { routeTree } from "@/routeTree.gen";

const EXPECTED_PATHS = [
  "/",
  "/about",
  "/what-we-do",
  "/food-donation",
  "/cow-donation",
  "/women-empowerment",
  "/nature-care",
  "/80g-certificate",
  "/donation",
  "/donation-confirmation",
  "/donor-dashboard",
  "/blog",
  "/category/blog",
  "/account-details",
  "/gallery",
  "/transparency",
  "/contact",
  "/donate",
  "/privacy-policy-2",
  "/terms-and-conditions",
  "/refund-cancellation",
  "/disclaimers",
];

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing & local assets", () => {
  it.each(EXPECTED_PATHS)("matches a page for %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("does not register the retired contact URL", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/contact-us").at(-1)?.routeId).toBe(rootRouteId);
  });

  it("resolves every site photo to a bundled local asset path", () => {
    for (const [key, photo] of Object.entries(photos)) {
      expect(photo.src, `photo ${key} missing src`).toBeTruthy();
      expect(photo.src, `photo ${key} should be a bundled local asset`).not.toMatch(/^https?:\/\//);
    }
  });
});
