import { createFileRoute } from "@tanstack/react-router";
import { Player } from "@/features/dooh/player";

export const Route = createFileRoute("/player")({
  validateSearch: (search: Record<string, unknown>): { device?: string } =>
    typeof search.device === "string" && search.device ? { device: search.device } : {},
  head: () => ({
    meta: [
      { title: "Player · innova mídia" },
      { name: "description", content: "Player de TV com agendamento, heartbeat e Proof-of-Play." },
      { property: "og:title", content: "Player · innova mídia" },
    ],
  }),
  component: PlayerRoute,
});

function PlayerRoute() {
  const { device } = Route.useSearch();
  return <Player device={device} />;
}
