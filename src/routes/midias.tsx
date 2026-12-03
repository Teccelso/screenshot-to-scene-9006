import { createFileRoute } from "@tanstack/react-router";
import { MediaView } from "@/features/dooh/views";

export const Route = createFileRoute("/midias")({
  head: () => ({
    meta: [
      { title: "Biblioteca de mídias · innova mídia" },
      { name: "description", content: "Imagens, vídeos e comunicados prontos para a programação das telas." },
      { property: "og:title", content: "Biblioteca de mídias · innova mídia" },
    ],
  }),
  component: MediaView,
});
