import { createFileRoute } from "@tanstack/react-router";
import { ReportsView } from "@/features/dooh/views";

export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios e Proof-of-Play · innova mídia" },
      { name: "description", content: "Comprovação de cada exibição, com filtros e exportação em CSV." },
      { property: "og:title", content: "Relatórios e Proof-of-Play · innova mídia" },
    ],
  }),
  component: ReportsView,
});
