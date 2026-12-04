import { createFileRoute } from '@tanstack/react-router';
import { CampaignsView } from '@/features/dooh/views';

export const Route = createFileRoute('/campanhas')({
  validateSearch: (search: Record<string, unknown>): { novo?: boolean } =>
    search['novo'] === true || search['novo'] === 'true' ? { novo: true } : {},
  head: () => ({ meta: [
    { title: 'Campanhas · innova Midia' },
    { name: 'description', content: 'Planeje, acompanhe e pause campanhas em toda a rede.' },
    { property: 'og:title', content: 'Campanhas · innova Midia' },
    { property: 'og:description', content: 'Planeje, acompanhe e pause campanhas em toda a rede.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: CampaignsPage,
});

function CampaignsPage() {
  const { novo } = Route.useSearch();
  return <CampaignsView initialNew={novo === true} />;
}
