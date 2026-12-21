type DialogModule = typeof import("./DonationDialog");

let pending: Promise<DialogModule> | undefined;
export let loadedDialog: DialogModule["default"] | undefined;

// Scroll, hover, focus and tap share one download. A failed preload can be retried.
export function loadDialog() {
  return (pending ??= import("./DonationDialog").then(
    (module) => {
      loadedDialog = module.default;
      return module;
    },
    (error) => {
      pending = undefined;
      throw error;
    },
  ));
}

export function warmDialog() {
  void loadDialog().catch(() => {});
}
