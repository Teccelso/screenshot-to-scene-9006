import { createFileRoute } from "@tanstack/react-router";
import { ScreensView } from "@/features/dooh/views";

export const Route = createFileRoute("/telas")({
  head: () => ({
    meta: [
      { title: "Telas e pontos · innova mídia" },
      { name: "description", content: "Cadastre e acompanhe os pontos de exibição da sua rede." },
      { property: "og:title", content: "Telas e pontos · innova mídia" },
    ],
  }),
  component: ScreensView,
});
