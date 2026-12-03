import { createFileRoute } from "@tanstack/react-router";
import { AdvertiserView } from "@/features/dooh/views";

export const Route = createFileRoute("/anunciante")({
  head: () => ({
    meta: [
      { title: "Portal do anunciante · innova mídia" },
      { name: "description", content: "Envie peças, acompanhe a revisão e veja os resultados das suas campanhas." },
      { property: "og:title", content: "Portal do anunciante · innova mídia" },
    ],
  }),
  component: AdvertiserView,
});
