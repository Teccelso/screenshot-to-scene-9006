import { createFileRoute } from "@tanstack/react-router";
import { ApprovalsView } from "@/features/dooh/views";

export const Route = createFileRoute("/aprovacoes")({
  head: () => ({
    meta: [
      { title: "Aprovações · innova mídia" },
      { name: "description", content: "Modere as peças enviadas antes de irem ao ar." },
      { property: "og:title", content: "Aprovações · innova mídia" },
    ],
  }),
  component: ApprovalsView,
});
