import { createFileRoute } from "@tanstack/react-router";
import { CampaignsView } from "@/features/dooh/views";

export const Route = createFileRoute("/campanhas")({
  validateSearch: (search: Record<string, unknown>): { novo?: true } =>
    search.novo === true || search.novo === "true" ? { novo: true } : {},
  head: () => ({
    meta: [
      { title: "Campanhas · innova mídia" },
      { name: "description", content: "Crie, pause e acompanhe campanhas em toda a rede." },
      { property: "og:title", content: "Campanhas · innova mídia" },
    ],
  }),
  component: Campaigns,
});

function Campaigns() {
  const { novo } = Route.useSearch();
  return <CampaignsView initialNew={novo === true} />;
}
