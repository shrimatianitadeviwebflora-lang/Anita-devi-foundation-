import { createFileRoute } from "@tanstack/react-router";
import { BlogJournalPage } from "@/routes/blog";

export const Route = createFileRoute("/category/blog")({
  head: () => ({
    meta: [
      { title: "Field Stories & Updates — Shrimati Anita Devi Foundation" },
      {
        name: "description",
        content:
          "Real stories and updates from our food drives, women's workshops, Gau Seva, and tree planting work.",
      },
      {
        property: "og:title",
        content: "Field Stories & Updates — Shrimati Anita Devi Foundation",
      },
      {
        property: "og:description",
        content: "Stories from our food, women's empowerment, cow care, and nature drives.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlogJournalPage,
});
