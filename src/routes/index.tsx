import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/dooh/dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Visão geral · innova mídia" },
      { name: "description", content: "Painel executivo da rede de telas innova mídia: telas, campanhas e exibições em um só lugar." },
      { property: "og:title", content: "Visão geral · innova mídia" },
      { property: "og:description", content: "Painel executivo da rede de telas innova mídia." },
    ],
  }),
  component: Dashboard,
});
