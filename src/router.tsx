import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { loadHiUi } from "./content/ui";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
    hydrate: async () => {
      if (typeof document !== "undefined" && document.documentElement.lang === "hi") {
        await loadHiUi();
      }
    },
  });

  return router;
};
