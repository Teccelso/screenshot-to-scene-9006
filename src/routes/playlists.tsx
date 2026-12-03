import { createFileRoute } from "@tanstack/react-router";
import { PlaylistsView } from "@/features/dooh/views";

export const Route = createFileRoute("/playlists")({
  head: () => ({
    meta: [
      { title: "Playlists · innova mídia" },
      { name: "description", content: "Organize a programação por dia, horário e período de veiculação." },
      { property: "og:title", content: "Playlists · innova mídia" },
    ],
  }),
  component: PlaylistsView,
});
