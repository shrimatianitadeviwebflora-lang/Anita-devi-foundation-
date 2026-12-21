import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/account-details")({
  beforeLoad: () => {
    throw redirect({ to: "/transparency" });
  },
});
